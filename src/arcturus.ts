import { randomUUID } from 'node:crypto';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { config } from './config.js';
import { pool, queryRowsSafe, withTransaction } from './db.js';
import {
  rconDisconnect,
  rconGiveBadge,
  rconGiveCredits,
  rconGivePoints,
  rconSetMotto,
} from './rcon.js';
import { hashPassword, isSafeImageUrl } from './security.js';

export interface ArcturusUser {
  id: number;
  username: string;
  password: string;
  mail: string;
  auth_ticket: string;
  account_created: number;
  last_login: number;
  last_online: number;
  motto: string;
  look: string;
  gender: 'M' | 'F';
  rank: number;
  credits: number;
  online: boolean;
  ip_register: string;
  ip_current: string;
}

export class AppError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
  }
}

function mapUserRow(r: RowDataPacket): ArcturusUser {
  return {
    id: Number(r.id),
    username: String(r.username ?? ''),
    password: String(r.password ?? ''),
    mail: String(r.mail ?? ''),
    auth_ticket: String(r.auth_ticket ?? ''),
    account_created: Number(r.account_created ?? 0),
    last_login: Number(r.last_login ?? 0),
    last_online: Number(r.last_online ?? 0),
    motto: String(r.motto ?? ''),
    look: String(r.look ?? 'hr-115-42.hd-195-19.ch-3030-82.lg-275-1408'),
    gender: String(r.gender ?? 'M').toUpperCase() === 'F' ? 'F' : 'M',
    rank: Number(r.rank ?? 1),
    credits: Number(r.credits ?? 0),
    online: String(r.online ?? '0') === '1',
    ip_register: String(r.ip_register ?? ''),
    ip_current: String(r.ip_current ?? ''),
  };
}

const USER_SELECT = `
  SELECT id, username, password, mail, auth_ticket, account_created, last_login, last_online,
         motto, look, gender, \`rank\`, credits, CAST(online AS CHAR) AS online, ip_register, ip_current
  FROM users
`;

export async function getUserById(userId: number): Promise<ArcturusUser | null> {
  const rows = await queryRowsSafe<RowDataPacket>(`${USER_SELECT} WHERE id = ? LIMIT 1`, [userId]);
  return rows[0] ? mapUserRow(rows[0]) : null;
}

export async function getUserByUsername(username: string): Promise<ArcturusUser | null> {
  const rows = await queryRowsSafe<RowDataPacket>(`${USER_SELECT} WHERE username = ? LIMIT 1`, [username]);
  return rows[0] ? mapUserRow(rows[0]) : null;
}

export async function isUserBanned(userId: number): Promise<boolean> {
  const rows = await queryRowsSafe<RowDataPacket>(
    'SELECT id FROM bans WHERE user_id = ? AND (ban_expire = 0 OR ban_expire > UNIX_TIMESTAMP()) LIMIT 1',
    [userId]
  );
  return rows.length > 0;
}

export async function getUserCurrencies(userId: number): Promise<{ duckets: number; diamonds: number }> {
  const rows = await queryRowsSafe<RowDataPacket>(
    'SELECT type, amount FROM users_currency WHERE user_id = ?',
    [userId]
  );
  let duckets = 0;
  let diamonds = 0;
  for (const r of rows) {
    const t = Number(r.type);
    const a = Number(r.amount ?? 0);
    if (t === config.currencies.ducketsType) duckets = a;
    if (t === config.currencies.diamondsType) diamonds = a;
  }
  return { duckets, diamonds };
}

export async function getUserSettings(userId: number): Promise<{
  achievementScore: number;
  respectsReceived: number;
  respectsGiven: number;
  onlineTime: number;
  clubExpireTimestamp: number;
}> {
  const rows = await queryRowsSafe<RowDataPacket>(
    `SELECT achievement_score, respects_received, respects_given, online_time, club_expire_timestamp
     FROM users_settings WHERE user_id = ? LIMIT 1`,
    [userId]
  );
  const s = rows[0];
  return {
    achievementScore: Number(s?.achievement_score ?? 0),
    respectsReceived: Number(s?.respects_received ?? 0),
    respectsGiven: Number(s?.respects_given ?? 0),
    onlineTime: Number(s?.online_time ?? 0),
    clubExpireTimestamp: Number(s?.club_expire_timestamp ?? 0),
  };
}

export async function registerArcturusUser(opts: {
  username: string;
  password: string;
  mail: string;
  gender: 'M' | 'F';
  look: string;
  ip: string;
}): Promise<number> {
  const pwHash = hashPassword(opts.password);
  const sso = `sso-${randomUUID()}`;
  const nowSec = Math.floor(Date.now() / 1000);

  return withTransaction(async (conn) => {
    const [existing] = await conn.execute<RowDataPacket[]>(
      'SELECT id FROM users WHERE username = ? LIMIT 1 FOR UPDATE',
      [opts.username]
    );
    if (existing.length > 0) {
      throw new AppError(409, 'Username is already taken.');
    }

    const [ins] = await conn.execute<ResultSetHeader>(
      `INSERT INTO users
       (username, password, mail, auth_ticket, account_created, last_login, last_online,
        motto, look, gender, \`rank\`, credits, online, ip_register, ip_current)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, '0', ?, ?)`,
      [
        opts.username,
        pwHash,
        opts.mail,
        sso,
        nowSec,
        nowSec,
        nowSec,
        config.starter.motto,
        opts.look,
        opts.gender,
        config.starter.credits,
        opts.ip.slice(0, 45),
        opts.ip.slice(0, 45),
      ]
    );
    const uid = Number(ins.insertId);

    await conn.execute('INSERT IGNORE INTO users_settings (user_id) VALUES (?)', [uid]).catch(() => {});

    if (config.starter.duckets > 0) {
      await conn
        .execute(
          'INSERT INTO users_currency (user_id, type, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount)',
          [uid, config.currencies.ducketsType, config.starter.duckets]
        )
        .catch(() => {});
    }
    if (config.starter.diamonds > 0) {
      await conn
        .execute(
          'INSERT INTO users_currency (user_id, type, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount)',
          [uid, config.currencies.diamondsType, config.starter.diamonds]
        )
        .catch(() => {});
    }
    return uid;
  });
}

export async function issueFreshSsoTicket(userId: number, ip: string): Promise<string> {
  const sso = `sso-${randomUUID()}`;
  const nowSec = Math.floor(Date.now() / 1000);
  await pool.execute('UPDATE users SET auth_ticket = ?, last_login = ?, ip_current = ? WHERE id = ?', [
    sso,
    nowSec,
    ip.slice(0, 45),
    userId,
  ]);
  return sso;
}

export async function updateUserSettingsAccount(opts: {
  user: ArcturusUser;
  motto: string;
  mail: string;
  gender: 'M' | 'F';
  newPassword?: string;
}): Promise<void> {
  if (opts.newPassword) {
    const newHash = hashPassword(opts.newPassword);
    const rotated = `sso-${randomUUID()}`;
    await pool.execute(
      'UPDATE users SET motto = ?, mail = ?, gender = ?, password = ?, auth_ticket = ? WHERE id = ?',
      [opts.motto, opts.mail, opts.gender, newHash, rotated, opts.user.id]
    );
  } else {
    await pool.execute('UPDATE users SET motto = ?, mail = ?, gender = ? WHERE id = ?', [
      opts.motto,
      opts.mail,
      opts.gender,
      opts.user.id,
    ]);
  }
  void rconSetMotto(opts.user.id, opts.motto);
}

export async function getBootstrapData(user: ArcturusUser | null) {
  const todayUtc = new Date().toISOString().slice(0, 10);

  const [
    onlineUsers,
    popularRooms,
    news,
    upcomingEvents,
    staff,
    recentThreads,
  ] = await Promise.all([
    queryRowsSafe<RowDataPacket>(
      `SELECT id, username, motto, look, \`rank\`
       FROM users WHERE CAST(online AS CHAR) = '1'
       ORDER BY username ASC LIMIT 30`
    ),
    queryRowsSafe<RowDataPacket>(
      `SELECT r.id, r.name, r.description, r.state, r.users, r.users_max, r.score,
              CAST(r.is_staff_picked AS CHAR) AS is_staff_picked,
              COALESCE(NULLIF(r.owner_name, ''), u.username, 'Unknown') AS owner_name
       FROM rooms r
       LEFT JOIN users u ON u.id = r.owner_id
       WHERE r.state != 'invisible'
       ORDER BY CAST(r.is_staff_picked AS CHAR) DESC, r.users DESC, r.score DESC, r.id ASC
       LIMIT 12`
    ),
    queryRowsSafe<RowDataPacket>(
      `SELECT n.*, (SELECT COUNT(*) FROM cms_news_comments c WHERE c.news_id = n.id) AS comment_count
       FROM cms_news n
       ORDER BY n.id DESC LIMIT 15`
    ),
    queryRowsSafe<RowDataPacket>(
      'SELECT * FROM cms_events ORDER BY id ASC LIMIT 4'
    ),
    queryRowsSafe<RowDataPacket>(
      `SELECT u.id, u.username, u.motto, u.look, u.\`rank\`, CAST(u.online AS CHAR) AS online,
              COALESCE(p.rank_name, CONCAT('Rank ', u.\`rank\`)) AS rank_name,
              COALESCE(p.badge, '') AS rank_badge
       FROM users u
       LEFT JOIN permissions p ON p.id = u.\`rank\`
       WHERE u.\`rank\` >= ?
       ORDER BY u.\`rank\` DESC, u.id ASC`,
      [config.minStaffRank]
    ),
    getRecentForumThreads(6),
  ]);

  let currencies = { duckets: 0, diamonds: 0 };
  let settings = {
    achievementScore: 0,
    respectsReceived: 0,
    respectsGiven: 0,
    onlineTime: 0,
    clubExpireTimestamp: 0,
  };
  let badges: RowDataPacket[] = [];
  let friends: RowDataPacket[] = [];
  let myRooms: RowDataPacket[] = [];
  let myGroups: RowDataPacket[] = [];
  let dailyClaim = { canClaimToday: false, streak: 0, totalClaims: 0 };

  if (user) {
    const [cur, set, bRows, fRows, rRows, gRows, dcRows] = await Promise.all([
      getUserCurrencies(user.id),
      getUserSettings(user.id),
      queryRowsSafe<RowDataPacket>(
        'SELECT badge_code, slot_id FROM users_badges WHERE user_id = ? ORDER BY slot_id DESC, id ASC LIMIT 30',
        [user.id]
      ),
      queryRowsSafe<RowDataPacket>(
        `SELECT u.id, u.username, u.motto, u.look, CAST(u.online AS CHAR) AS online
         FROM messenger_friendships f
         JOIN users u ON u.id = f.user_two_id
         WHERE f.user_one_id = ?
         ORDER BY CAST(u.online AS CHAR) DESC, u.username ASC LIMIT 40`,
        [user.id]
      ),
      queryRowsSafe<RowDataPacket>(
        'SELECT id, name, description, state, users, users_max, score FROM rooms WHERE owner_id = ? ORDER BY id DESC LIMIT 20',
        [user.id]
      ),
      queryRowsSafe<RowDataPacket>(
        `SELECT g.id, g.name, g.description, g.badge
         FROM guilds_members gm
         JOIN guilds g ON g.id = gm.guild_id
         WHERE gm.user_id = ?
         ORDER BY g.id DESC LIMIT 12`,
        [user.id]
      ),
      queryRowsSafe<RowDataPacket>(
        'SELECT last_claim_date, streak, total_claims FROM cms_daily_claims WHERE user_id = ? LIMIT 1',
        [user.id]
      ),
    ]);
    currencies = cur;
    settings = set;
    badges = bRows;
    friends = fRows.map((f) => ({ ...f, online: String(f.online) === '1' }));
    myRooms = rRows;
    myGroups = gRows;

    const dc = dcRows[0];
    dailyClaim = {
      canClaimToday: String(dc?.last_claim_date ?? '') !== todayUtc,
      streak: Number(dc?.streak ?? 0),
      totalClaims: Number(dc?.total_claims ?? 0),
    };
  }

  return {
    hotel: {
      name: config.hotelName,
      tag: config.hotelTag,
      description: config.hotelDescription,
      clientUrl: config.clientUrl,
      avatarImagerUrl: config.avatarImagerUrl,
      badgeImageUrl: config.badgeImageUrl,
      minStaffRank: config.minStaffRank,
      daily: config.daily,
    },
    user: user
      ? {
          id: user.id,
          username: user.username,
          mail: user.mail,
          motto: user.motto,
          look: user.look,
          gender: user.gender,
          rank: user.rank,
          credits: user.credits,
          duckets: currencies.duckets,
          diamonds: currencies.diamonds,
          online: user.online,
          sso: user.auth_ticket,
          settings,
          dailyClaim,
        }
      : null,
    onlineCount: onlineUsers.length,
    onlineUsers,
    popularRooms: popularRooms.map((r) => ({
      ...r,
      isStaffPicked: String(r.is_staff_picked ?? '0') === '1',
    })),
    news,
    upcomingEvents,
    recentThreads,
    staff: staff.map((s) => ({ ...s, online: String(s.online) === '1' })),
    badges,
    friends,
    myRooms,
    myGroups,
  };
}

export async function getCommunityData() {
  const [onlineUsers, staff, groups, rawPhotos, recentHabbos] = await Promise.all([
    queryRowsSafe<RowDataPacket>(
      `SELECT id, username, motto, look, \`rank\`
       FROM users WHERE CAST(online AS CHAR) = '1'
       ORDER BY username ASC LIMIT 50`
    ),
    queryRowsSafe<RowDataPacket>(
      `SELECT u.id, u.username, u.motto, u.look, u.\`rank\`, CAST(u.online AS CHAR) AS online,
              COALESCE(p.rank_name, CONCAT('Rank ', u.\`rank\`)) AS rank_name,
              COALESCE(p.badge, '') AS rank_badge
       FROM users u
       LEFT JOIN permissions p ON p.id = u.\`rank\`
       WHERE u.\`rank\` >= ?
       ORDER BY u.\`rank\` DESC, u.id ASC`,
      [config.minStaffRank]
    ),
    queryRowsSafe<RowDataPacket>(
      `SELECT g.id, g.name, g.description, g.badge, g.room_id, g.date_created,
              COALESCE(u.username, 'Unknown') AS owner_name,
              COALESCE(r.name, '') AS room_name,
              (SELECT COUNT(*) FROM guilds_members gm WHERE gm.guild_id = g.id) AS member_count
       FROM guilds g
       LEFT JOIN users u ON u.id = g.user_id
       LEFT JOIN rooms r ON r.id = g.room_id
       ORDER BY member_count DESC, g.id DESC LIMIT 24`
    ),
    queryRowsSafe<RowDataPacket>(
      `SELECT c.id, c.user_id, c.room_id, c.timestamp, c.url,
              COALESCE(u.username, 'Unknown') AS username,
              COALESCE(u.look, '') AS user_look,
              COALESCE(r.name, 'Hotel Room') AS room_name
       FROM camera_web c
       LEFT JOIN users u ON u.id = c.user_id
       LEFT JOIN rooms r ON r.id = c.room_id
       ORDER BY c.id DESC LIMIT 20`
    ),
    queryRowsSafe<RowDataPacket>(
      `SELECT id, username, motto, look, \`rank\`, CAST(online AS CHAR) AS online, account_created
       FROM users ORDER BY id DESC LIMIT 12`
    ),
  ]);

  const photos = rawPhotos.filter((p) => isSafeImageUrl(String(p.url ?? '')));

  return {
    onlineUsers,
    staff: staff.map((s) => ({ ...s, online: String(s.online) === '1' })),
    groups,
    photos,
    recentHabbos: recentHabbos.map((h) => ({ ...h, online: String(h.online) === '1' })),
  };
}

export async function getPublicProfile(username: string) {
  const userRows = await queryRowsSafe<RowDataPacket>(
    `SELECT u.id, u.username, u.motto, u.look, u.gender, u.\`rank\`,
            CAST(u.online AS CHAR) AS online, u.account_created, u.last_online,
            COALESCE(p.rank_name, CONCAT('Rank ', u.\`rank\`)) AS rank_name
     FROM users u
     LEFT JOIN permissions p ON p.id = u.\`rank\`
     WHERE u.username = ? LIMIT 1`,
    [username]
  );
  const target = userRows[0];
  if (!target) {
    throw new AppError(404, 'Habbo not found.');
  }

  const uid = Number(target.id);
  const [settings, badges, groups, rooms, rawPhotos] = await Promise.all([
    getUserSettings(uid),
    queryRowsSafe<RowDataPacket>(
      'SELECT badge_code, slot_id FROM users_badges WHERE user_id = ? ORDER BY slot_id DESC, id ASC LIMIT 24',
      [uid]
    ),
    queryRowsSafe<RowDataPacket>(
      `SELECT g.id, g.name, g.badge
       FROM guilds_members gm JOIN guilds g ON g.id = gm.guild_id
       WHERE gm.user_id = ? ORDER BY g.id DESC LIMIT 12`,
      [uid]
    ),
    queryRowsSafe<RowDataPacket>(
      `SELECT id, name, description, state, users, users_max, score
       FROM rooms WHERE owner_id = ? AND state != 'invisible'
       ORDER BY score DESC, id DESC LIMIT 12`,
      [uid]
    ),
    queryRowsSafe<RowDataPacket>(
      'SELECT id, room_id, timestamp, url FROM camera_web WHERE user_id = ? ORDER BY id DESC LIMIT 8',
      [uid]
    ),
  ]);

  return {
    user: {
      id: uid,
      username: String(target.username),
      motto: String(target.motto ?? ''),
      look: String(target.look ?? ''),
      gender: String(target.gender ?? 'M').toUpperCase() === 'F' ? 'F' : 'M',
      rank: Number(target.rank ?? 1),
      rankName: String(target.rank_name ?? 'Member'),
      online: String(target.online ?? '0') === '1',
      accountCreated: Number(target.account_created ?? 0),
      lastOnline: Number(target.last_online ?? 0),
    },
    stats: settings,
    badges,
    groups,
    rooms,
    photos: rawPhotos.filter((p) => isSafeImageUrl(String(p.url ?? ''))),
  };
}

export async function claimDailyReward(userId: number) {
  const todayUtc = new Date().toISOString().slice(0, 10);
  const yesterdayUtc = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);

  const result = await withTransaction(async (conn) => {
    const [rows] = await conn.execute<RowDataPacket[]>(
      'SELECT last_claim_date, streak, total_claims FROM cms_daily_claims WHERE user_id = ? LIMIT 1 FOR UPDATE',
      [userId]
    );
    const existing = rows[0];
    if (existing && String(existing.last_claim_date) === todayUtc) {
      throw new AppError(409, 'You already claimed your daily reward today!');
    }

    const prevStreak = existing ? Number(existing.streak ?? 0) : 0;
    const nextStreak =
      existing && String(existing.last_claim_date) === yesterdayUtc
        ? prevStreak >= 7
          ? 1
          : prevStreak + 1
        : 1;
    const totalClaims = (existing ? Number(existing.total_claims ?? 0) : 0) + 1;

    const credits = config.daily.credits;
    const duckets = config.daily.duckets;
    const diamonds = nextStreak === 7 ? config.daily.streakDiamonds : 0;

    await conn.execute(
      `INSERT INTO cms_daily_claims (user_id, last_claim_date, streak, total_claims)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         last_claim_date = VALUES(last_claim_date),
         streak = VALUES(streak),
         total_claims = VALUES(total_claims)`,
      [userId, todayUtc, nextStreak, totalClaims]
    );

    if (credits > 0) {
      await conn.execute('UPDATE users SET credits = credits + ? WHERE id = ?', [credits, userId]);
    }
    if (duckets > 0) {
      await conn.execute(
        'INSERT INTO users_currency (user_id, type, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = amount + VALUES(amount)',
        [userId, config.currencies.ducketsType, duckets]
      );
    }
    if (diamonds > 0) {
      await conn.execute(
        'INSERT INTO users_currency (user_id, type, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = amount + VALUES(amount)',
        [userId, config.currencies.diamondsType, diamonds]
      );
    }

    return { streak: nextStreak, totalClaims, credits, duckets, diamonds };
  });

  if (result.credits > 0) void rconGiveCredits(userId, result.credits);
  if (result.duckets > 0) void rconGivePoints(userId, config.currencies.ducketsType, result.duckets);
  if (result.diamonds > 0) void rconGivePoints(userId, config.currencies.diamondsType, result.diamonds);

  return result;
}

export async function redeemVoucher(userId: number, rawCode: string) {
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
    throw new AppError(400, 'Voucher code must be 3-40 alphanumeric characters.');
  }

  const reward = await withTransaction(async (conn) => {
    const [vRows] = await conn.execute<RowDataPacket[]>(
      'SELECT * FROM cms_vouchers WHERE code = ? LIMIT 1 FOR UPDATE',
      [code]
    );
    const v = vRows[0];
    if (!v) throw new AppError(404, 'Voucher code not found.');
    if (v.expires_at && new Date(v.expires_at).getTime() <= Date.now()) {
      throw new AppError(400, 'This voucher code has expired.');
    }
    if (Number(v.uses_count ?? 0) >= Number(v.max_uses ?? 0)) {
      throw new AppError(400, 'This voucher code has reached its redemption limit.');
    }

    const vid = Number(v.id);
    const [claimed] = await conn.execute<RowDataPacket[]>(
      'SELECT 1 FROM cms_voucher_redemptions WHERE voucher_id = ? AND user_id = ? LIMIT 1',
      [vid, userId]
    );
    if (claimed.length > 0) {
      throw new AppError(409, 'You have already redeemed this voucher code.');
    }

    await conn.execute('INSERT INTO cms_voucher_redemptions (voucher_id, user_id) VALUES (?, ?)', [vid, userId]);
    await conn.execute('UPDATE cms_vouchers SET uses_count = uses_count + 1 WHERE id = ?', [vid]);

    const credits = Math.max(0, Number(v.credits ?? 0));
    const duckets = Math.max(0, Number(v.duckets ?? 0));
    const diamonds = Math.max(0, Number(v.diamonds ?? 0));
    const badgeCode = String(v.badge_code ?? '').trim().toUpperCase();

    if (credits > 0) {
      await conn.execute('UPDATE users SET credits = credits + ? WHERE id = ?', [credits, userId]);
    }
    if (duckets > 0) {
      await conn.execute(
        'INSERT INTO users_currency (user_id, type, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = amount + VALUES(amount)',
        [userId, config.currencies.ducketsType, duckets]
      );
    }
    if (diamonds > 0) {
      await conn.execute(
        'INSERT INTO users_currency (user_id, type, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = amount + VALUES(amount)',
        [userId, config.currencies.diamondsType, diamonds]
      );
    }
    if (badgeCode) {
      await conn.execute(
        'INSERT IGNORE INTO users_badges (user_id, slot_id, badge_code) VALUES (?, 0, ?)',
        [userId, badgeCode]
      );
    }

    return { code, credits, duckets, diamonds, badgeCode };
  });

  if (reward.credits > 0) void rconGiveCredits(userId, reward.credits);
  if (reward.duckets > 0) void rconGivePoints(userId, config.currencies.ducketsType, reward.duckets);
  if (reward.diamonds > 0) void rconGivePoints(userId, config.currencies.diamondsType, reward.diamonds);
  if (reward.badgeCode) void rconGiveBadge(userId, reward.badgeCode);

  return reward;
}

export async function getNewsComments(newsId: number) {
  return queryRowsSafe<RowDataPacket>(
    `SELECT id, news_id, user_id, username, look, comment, created_at
     FROM cms_news_comments WHERE news_id = ?
     ORDER BY id DESC LIMIT 40`,
    [newsId]
  );
}

export async function addNewsComment(user: ArcturusUser, newsId: number, rawComment: string) {
  const comment = rawComment.trim().slice(0, 300);
  if (comment.length < 2) {
    throw new AppError(400, 'Comment must be at least 2 characters.');
  }
  const [exists] = await pool.execute<RowDataPacket[]>('SELECT id FROM cms_news WHERE id = ? LIMIT 1', [newsId]);
  if (!exists[0]) {
    throw new AppError(404, 'News article not found.');
  }
  await pool.execute(
    'INSERT INTO cms_news_comments (news_id, user_id, username, look, comment) VALUES (?, ?, ?, ?, ?)',
    [newsId, user.id, user.username, user.look, comment]
  );
}

export async function logStaffAudit(
  staff: ArcturusUser,
  action: string,
  targetName: string,
  detail: string
): Promise<void> {
  await pool
    .execute(
      'INSERT INTO cms_audit_logs (staff_id, staff_name, action, target_name, detail) VALUES (?, ?, ?, ?, ?)',
      [staff.id, staff.username, action.slice(0, 32), targetName.slice(0, 64), detail.slice(0, 255)]
    )
    .catch(() => {});
}

export async function getHkOverview() {
  const [users, news, forumThreads, events, vouchers, bans, roomCountRows, photoCountRows, auditLogs] =
    await Promise.all([
      queryRowsSafe<RowDataPacket>(
        `SELECT u.id, u.username, u.motto, u.credits, u.\`rank\`,
                CAST(u.online AS CHAR) AS online,
                COALESCE(d.amount, 0) AS duckets,
                COALESCE(di.amount, 0) AS diamonds
         FROM users u
         LEFT JOIN users_currency d ON d.user_id = u.id AND d.type = ?
         LEFT JOIN users_currency di ON di.user_id = u.id AND di.type = ?
         ORDER BY u.id DESC LIMIT 100`,
        [config.currencies.ducketsType, config.currencies.diamondsType]
      ),
      queryRowsSafe<RowDataPacket>('SELECT id, title, author, banner_color, created_at FROM cms_news ORDER BY id DESC'),
      queryRowsSafe<RowDataPacket>(
        `SELECT t.id, t.title, t.username, t.pinned, t.locked, t.replies_count, t.created_at,
                COALESCE(c.name, 'Forum') AS category_name
         FROM cms_forum_threads t LEFT JOIN cms_forum_categories c ON c.id = t.category_id
         ORDER BY t.id DESC LIMIT 60`
      ),
      queryRowsSafe<RowDataPacket>('SELECT * FROM cms_events ORDER BY id ASC'),
      queryRowsSafe<RowDataPacket>('SELECT * FROM cms_vouchers ORDER BY id DESC'),
      queryRowsSafe<RowDataPacket>(
        `SELECT b.id, b.user_id, b.ban_reason, b.ban_expire, b.timestamp,
                COALESCE(u.username, CONCAT('User #', b.user_id)) AS username,
                COALESCE(s.username, 'Staff') AS staff_name
         FROM bans b
         LEFT JOIN users u ON u.id = b.user_id
         LEFT JOIN users s ON s.id = b.user_staff_id
         WHERE b.ban_expire = 0 OR b.ban_expire > UNIX_TIMESTAMP()
         ORDER BY b.id DESC LIMIT 40`
      ),
      queryRowsSafe<RowDataPacket>('SELECT COUNT(*) AS c FROM rooms'),
      queryRowsSafe<RowDataPacket>('SELECT COUNT(*) AS c FROM camera_web'),
      queryRowsSafe<RowDataPacket>('SELECT * FROM cms_audit_logs ORDER BY id DESC LIMIT 40'),
    ]);

  const formattedUsers = users.map((u) => ({ ...u, online: String(u.online) === '1' }));

  return {
    stats: {
      users: formattedUsers.length,
      online: formattedUsers.filter((u) => u.online).length,
      rooms: Number(roomCountRows[0]?.c ?? 0),
      photos: Number(photoCountRows[0]?.c ?? 0),
    },
    users: formattedUsers,
    news,
    forumThreads: forumThreads.map((t) => ({ ...t, pinned: Number(t.pinned) === 1, locked: Number(t.locked) === 1 })),
    events,
    vouchers,
    bans,
    auditLogs,
  };
}

export async function hkUpdateUser(
  admin: ArcturusUser,
  body: Record<string, unknown>
): Promise<void> {
  const uid = Math.trunc(Number(body.id));
  if (!Number.isFinite(uid) || uid <= 0) {
    throw new AppError(400, 'Invalid user ID.');
  }
  const target = await getUserById(uid);
  if (!target) {
    throw new AppError(404, 'User not found.');
  }
  if (uid !== admin.id && target.rank >= admin.rank) {
    throw new AppError(403, 'Cannot edit a staff member of equal or higher rank.');
  }

  const rawCredits = Number(body.credits ?? target.credits);
  const rawDuckets = Number(body.duckets ?? 0);
  const rawDiamonds = Number(body.diamonds ?? 0);
  const rawRank = Number(body.rank ?? target.rank);
  if (
    !Number.isFinite(rawCredits) ||
    !Number.isFinite(rawDuckets) ||
    !Number.isFinite(rawDiamonds) ||
    !Number.isFinite(rawRank)
  ) {
    throw new AppError(400, 'Currency and rank values must be finite numbers.');
  }

  const credits = Math.max(0, Math.min(100_000_000, Math.trunc(rawCredits)));
  const duckets = Math.max(0, Math.min(100_000_000, Math.trunc(rawDuckets)));
  const diamonds = Math.max(0, Math.min(10_000_000, Math.trunc(rawDiamonds)));
  const nextRank = Math.max(1, Math.min(20, Math.trunc(rawRank)));

  if (uid === admin.id && nextRank !== admin.rank) {
    throw new AppError(403, 'Cannot change your own rank level.');
  }
  if (uid !== admin.id && nextRank >= admin.rank) {
    throw new AppError(403, 'Cannot grant a rank equal to or higher than your own.');
  }

  const motto = String(body.motto ?? target.motto).trim().slice(0, 127);

  await pool.execute('UPDATE users SET credits = ?, \`rank\` = ?, motto = ? WHERE id = ?', [
    credits,
    nextRank,
    motto,
    uid,
  ]);
  await pool
    .execute(
      'INSERT INTO users_currency (user_id, type, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount)',
      [uid, config.currencies.ducketsType, duckets]
    )
    .catch(() => {});
  await pool
    .execute(
      'INSERT INTO users_currency (user_id, type, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount)',
      [uid, config.currencies.diamondsType, diamonds]
    )
    .catch(() => {});

  void rconSetMotto(uid, motto);
  await logStaffAudit(
    admin,
    'EDIT_USER',
    target.username,
    `Credits=${credits}, Duckets=${duckets}, Diamonds=${diamonds}, Rank=${nextRank}`
  );
}

export async function hkBanUser(
  admin: ArcturusUser,
  username: string,
  reason: string,
  hours: number
): Promise<string> {
  const target = await getUserByUsername(username);
  if (!target) throw new AppError(404, `Habbo "${username}" not found.`);
  if (target.id === admin.id || target.rank >= admin.rank) {
    throw new AppError(403, 'Cannot ban yourself or a staff member of equal or higher rank.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const banExpire = hours <= 0 ? 0 : nowSec + Math.min(87600, Math.trunc(hours)) * 3600;
  const cleanReason = reason.trim().slice(0, 255) || 'Banned by Hotel Staff';

  await pool.execute(
    `INSERT INTO bans (user_id, ip, machine_id, user_staff_id, timestamp, ban_expire, ban_reason, type)
     VALUES (?, ?, '', ?, ?, ?, ?, 'account')`,
    [target.id, target.ip_current || '127.0.0.1', admin.id, nowSec, banExpire, cleanReason]
  );

  void rconDisconnect(target.id);
  await logStaffAudit(admin, 'BAN', target.username, cleanReason);
  return target.username;
}

// ---------------------------------------------------------------------------
// Forum
// ---------------------------------------------------------------------------

function mapThread(t: RowDataPacket) {
  return { ...t, pinned: Number(t.pinned) === 1, locked: Number(t.locked) === 1 };
}

export async function getRecentForumThreads(limit: number) {
  const rows = await queryRowsSafe<RowDataPacket>(
    `SELECT t.id, t.category_id, t.username, t.look, t.title, t.replies_count, t.views,
            t.pinned, t.locked, t.created_at, t.last_reply_at, t.last_reply_by,
            COALESCE(c.name, 'Forum') AS category_name
     FROM cms_forum_threads t LEFT JOIN cms_forum_categories c ON c.id = t.category_id
     ORDER BY t.last_reply_at DESC, t.id DESC LIMIT ${Math.max(1, Math.min(50, Math.trunc(limit)))}`
  );
  return rows.map(mapThread);
}

export async function getForumCategories() {
  return queryRowsSafe<RowDataPacket>(
    `SELECT c.id, c.name, c.description, c.icon, c.staff_only, c.sort_order,
            (SELECT COUNT(*) FROM cms_forum_threads t WHERE t.category_id = c.id) AS thread_count,
            (SELECT COALESCE(SUM(t.replies_count), 0) FROM cms_forum_threads t WHERE t.category_id = c.id) AS reply_count,
            (SELECT t.title FROM cms_forum_threads t WHERE t.category_id = c.id ORDER BY t.last_reply_at DESC, t.id DESC LIMIT 1) AS last_thread_title,
            (SELECT t.id FROM cms_forum_threads t WHERE t.category_id = c.id ORDER BY t.last_reply_at DESC, t.id DESC LIMIT 1) AS last_thread_id,
            (SELECT t.last_reply_by FROM cms_forum_threads t WHERE t.category_id = c.id ORDER BY t.last_reply_at DESC, t.id DESC LIMIT 1) AS last_reply_by
     FROM cms_forum_categories c
     ORDER BY c.sort_order ASC, c.id ASC`
  );
}

export async function getForumThreads(categoryId: number) {
  const cats = await queryRowsSafe<RowDataPacket>(
    'SELECT id, name, description, icon, staff_only FROM cms_forum_categories WHERE id = ? LIMIT 1',
    [categoryId]
  );
  if (!cats[0]) throw new AppError(404, 'Forum board not found.');
  const threads = await queryRowsSafe<RowDataPacket>(
    `SELECT id, category_id, user_id, username, look, title, replies_count, views, pinned, locked,
            created_at, last_reply_at, last_reply_by
     FROM cms_forum_threads WHERE category_id = ?
     ORDER BY pinned DESC, last_reply_at DESC, id DESC LIMIT 100`,
    [categoryId]
  );
  return { category: cats[0], threads: threads.map(mapThread) };
}

export async function getForumThread(threadId: number) {
  const rows = await queryRowsSafe<RowDataPacket>(
    `SELECT t.*, COALESCE(c.name, 'Forum') AS category_name, COALESCE(u.\`rank\`, 1) AS author_rank
     FROM cms_forum_threads t
     LEFT JOIN cms_forum_categories c ON c.id = t.category_id
     LEFT JOIN users u ON u.id = t.user_id
     WHERE t.id = ? LIMIT 1`,
    [threadId]
  );
  if (!rows[0]) throw new AppError(404, 'Thread not found.');
  await pool.execute('UPDATE cms_forum_threads SET views = views + 1 WHERE id = ?', [threadId]).catch(() => {});
  const posts = await queryRowsSafe<RowDataPacket>(
    `SELECT p.id, p.thread_id, p.user_id, p.username, p.look, p.body, p.created_at,
            COALESCE(u.\`rank\`, 1) AS author_rank
     FROM cms_forum_posts p LEFT JOIN users u ON u.id = p.user_id
     WHERE p.thread_id = ? ORDER BY p.id ASC LIMIT 300`,
    [threadId]
  );
  return { thread: mapThread(rows[0]), posts };
}

export async function createForumThread(user: ArcturusUser, categoryId: number, rawTitle: string, rawBody: string) {
  const title = rawTitle.trim().slice(0, 120);
  const body = rawBody.trim().slice(0, 5000);
  if (title.length < 3) throw new AppError(400, 'Thread title must be at least 3 characters.');
  if (body.length < 5) throw new AppError(400, 'Thread message must be at least 5 characters.');
  const cats = await queryRowsSafe<RowDataPacket>(
    'SELECT id, staff_only FROM cms_forum_categories WHERE id = ? LIMIT 1',
    [categoryId]
  );
  if (!cats[0]) throw new AppError(404, 'Forum board not found.');
  if (Number(cats[0].staff_only) === 1 && user.rank < config.minStaffRank) {
    throw new AppError(403, 'Only Hotel Staff can start threads on this board.');
  }
  const [ins] = await pool.execute<ResultSetHeader>(
    `INSERT INTO cms_forum_threads (category_id, user_id, username, look, title, body, last_reply_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [categoryId, user.id, user.username, user.look, title, body, user.username]
  );
  return Number(ins.insertId);
}

export async function addForumReply(user: ArcturusUser, threadId: number, rawBody: string) {
  const body = rawBody.trim().slice(0, 3000);
  if (body.length < 2) throw new AppError(400, 'Reply must be at least 2 characters.');
  const rows = await queryRowsSafe<RowDataPacket>('SELECT id, locked FROM cms_forum_threads WHERE id = ? LIMIT 1', [
    threadId,
  ]);
  if (!rows[0]) throw new AppError(404, 'Thread not found.');
  if (Number(rows[0].locked) === 1 && user.rank < config.minStaffRank) {
    throw new AppError(403, 'This thread is locked.');
  }
  await withTransaction(async (conn) => {
    await conn.execute(
      'INSERT INTO cms_forum_posts (thread_id, user_id, username, look, body) VALUES (?, ?, ?, ?, ?)',
      [threadId, user.id, user.username, user.look, body]
    );
    await conn.execute(
      `UPDATE cms_forum_threads
       SET replies_count = replies_count + 1, last_reply_at = CURRENT_TIMESTAMP, last_reply_by = ?
       WHERE id = ?`,
      [user.username, threadId]
    );
  });
}

export async function hkToggleForumThread(threadId: number, field: 'pinned' | 'locked'): Promise<boolean> {
  const col = field === 'pinned' ? 'pinned' : 'locked';
  const rows = await queryRowsSafe<RowDataPacket>(`SELECT ${col} AS v FROM cms_forum_threads WHERE id = ? LIMIT 1`, [
    threadId,
  ]);
  if (!rows[0]) throw new AppError(404, 'Thread not found.');
  const next = Number(rows[0].v) === 1 ? 0 : 1;
  await pool.execute(`UPDATE cms_forum_threads SET ${col} = ? WHERE id = ?`, [next, threadId]);
  return next === 1;
}

export async function hkDeleteForumThread(threadId: number): Promise<void> {
  await withTransaction(async (conn) => {
    await conn.execute('DELETE FROM cms_forum_posts WHERE thread_id = ?', [threadId]);
    await conn.execute('DELETE FROM cms_forum_threads WHERE id = ?', [threadId]);
  });
}

export async function hkDeleteForumPost(postId: number): Promise<void> {
  const rows = await queryRowsSafe<RowDataPacket>('SELECT thread_id FROM cms_forum_posts WHERE id = ? LIMIT 1', [
    postId,
  ]);
  if (!rows[0]) throw new AppError(404, 'Post not found.');
  await withTransaction(async (conn) => {
    await conn.execute('DELETE FROM cms_forum_posts WHERE id = ?', [postId]);
    await conn.execute(
      'UPDATE cms_forum_threads SET replies_count = GREATEST(replies_count - 1, 0) WHERE id = ?',
      [Number(rows[0].thread_id)]
    );
  });
}
