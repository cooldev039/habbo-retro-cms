import type http from 'node:http';
import type { RowDataPacket } from 'mysql2';
import {
  addForumReply,
  addNewsComment,
  createForumThread,
  getForumCategories,
  getForumThread,
  getForumThreads,
  hkDeleteForumPost,
  hkDeleteForumThread,
  hkToggleForumThread,
  AppError,
  type ArcturusUser,
  claimDailyReward,
  getBootstrapData,
  getCommunityData,
  getHkOverview,
  getNewsComments,
  getPublicProfile,
  getUserById,
  getUserByUsername,
  hkBanUser,
  hkUpdateUser,
  issueFreshSsoTicket,
  isUserBanned,
  logStaffAudit,
  redeemVoucher,
  registerArcturusUser,
  updateUserSettingsAccount,
} from './arcturus.js';
import { config } from './config.js';
import { pool, queryRowsSafe } from './db.js';
import { rconGiveBadge, rconHotelAlert, rconUpdateCatalog } from './rcon.js';
import {
  BASE_SECURITY_HEADERS,
  buildCspHeader,
  checkRateLimit,
  createSession,
  deleteSession,
  getClientIp,
  getSessionUserId,
  HttpBodyError,
  isSafeImageUrl,
  isSameOriginMutation,
  readJsonBodySafe,
  setSessionCookie,
  verifyPassword,
} from './security.js';
import { renderCmsHtml } from './templates/cmsPage.js';

const DEFAULT_MALE_LOOK = 'hr-115-42.hd-195-19.ch-3030-82.lg-275-1408.fa-1201.ca-1804-64';
const DEFAULT_FEMALE_LOOK = 'hr-515-33.hd-600-1.ch-635-70.lg-716-66.sh-730-62';

function sendJson(res: http.ServerResponse, status: number, data: unknown, cookie?: string): void {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...BASE_SECURITY_HEADERS,
  };
  if (cookie) headers['Set-Cookie'] = cookie;
  res.writeHead(status, headers);
  res.end(JSON.stringify(data));
}

async function resolveSessionUser(req: http.IncomingMessage): Promise<ArcturusUser | null> {
  const uid = getSessionUserId(req);
  if (!uid) return null;
  if (await isUserBanned(uid)) return null;
  return await getUserById(uid);
}

function sanitizeLook(raw: unknown, gender: 'M' | 'F'): string {
  const s = String(raw ?? '').trim();
  if (/^[a-z0-9.-]{6,220}$/i.test(s)) return s;
  return gender === 'F' ? DEFAULT_FEMALE_LOOK : DEFAULT_MALE_LOOK;
}

export async function handleRequest(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
  try {
    const url = new URL(req.url ?? '/', `http://127.0.0.1:${config.port}`);
    const path = url.pathname;

    if (req.method === 'POST' && !isSameOriginMutation(req)) {
      sendJson(res, 403, { error: 'Forbidden cross-origin request.' });
      return;
    }

    if (req.method === 'GET' && path === '/health') {
      let dbConnected = false;
      try {
        await pool.query('SELECT 1');
        dbConnected = true;
      } catch {
        dbConnected = false;
      }
      sendJson(res, 200, { ok: true, hotelName: config.hotelName, dbConnected });
      return;
    }

    if (req.method === 'GET' && path === '/') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        ...BASE_SECURITY_HEADERS,
        'Content-Security-Policy': buildCspHeader(),
      });
      res.end(renderCmsHtml());
      return;
    }

    // Public read endpoints
    if (req.method === 'GET' && path === '/api/bootstrap') {
      const user = await resolveSessionUser(req);
      sendJson(res, 200, await getBootstrapData(user));
      return;
    }

    if (req.method === 'GET' && path === '/api/community') {
      sendJson(res, 200, await getCommunityData());
      return;
    }

    if (req.method === 'GET' && path === '/api/forum') {
      sendJson(res, 200, { categories: await getForumCategories() });
      return;
    }

    if (req.method === 'GET' && path === '/api/forum/threads') {
      const categoryId = Math.trunc(Number(url.searchParams.get('categoryId') ?? 0));
      if (!Number.isFinite(categoryId) || categoryId <= 0) {
        sendJson(res, 400, { error: 'Invalid categoryId parameter.' });
        return;
      }
      sendJson(res, 200, await getForumThreads(categoryId));
      return;
    }

    if (req.method === 'GET' && path === '/api/forum/thread') {
      const threadId = Math.trunc(Number(url.searchParams.get('id') ?? 0));
      if (!Number.isFinite(threadId) || threadId <= 0) {
        sendJson(res, 400, { error: 'Invalid thread id parameter.' });
        return;
      }
      sendJson(res, 200, await getForumThread(threadId));
      return;
    }

    if (req.method === 'GET' && path === '/api/events') {
      const events = await queryRowsSafe<RowDataPacket>('SELECT * FROM cms_events ORDER BY id ASC');
      sendJson(res, 200, { events });
      return;
    }

    if (req.method === 'GET' && path === '/api/news/comments') {
      const newsId = Math.trunc(Number(url.searchParams.get('newsId') ?? 0));
      if (!Number.isFinite(newsId) || newsId <= 0) {
        sendJson(res, 400, { error: 'Invalid newsId parameter.' });
        return;
      }
      sendJson(res, 200, { comments: await getNewsComments(newsId) });
      return;
    }

    if (req.method === 'GET' && path === '/api/profile') {
      const username = String(url.searchParams.get('username') ?? '').trim();
      if (!/^[a-zA-Z0-9_.-]{1,24}$/.test(username)) {
        sendJson(res, 400, { error: 'Invalid Habbo username format.' });
        return;
      }
      sendJson(res, 200, await getPublicProfile(username));
      return;
    }

    // Auth endpoints
    if (req.method === 'POST' && path === '/api/register') {
      if (!checkRateLimit('auth', req, 15, 60_000)) {
        sendJson(res, 429, { error: 'Too many registration attempts — please wait 1 minute.' });
        return;
      }
      const b = await readJsonBodySafe(req, 32768);
      const username = String(b.username ?? '').trim();
      const password = String(b.password ?? '');
      const mailRaw = String(b.mail ?? '').trim().slice(0, 120);
      const gender: 'M' | 'F' = b.gender === 'F' ? 'F' : 'M';
      const look = sanitizeLook(b.look, gender);

      if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(username)) {
        sendJson(res, 400, { error: 'Username must be 3-24 characters (letters, numbers, . _ -).' });
        return;
      }
      if (password.length < 8 || password.length > 128) {
        sendJson(res, 400, { error: 'Password must be between 8 and 128 characters.' });
        return;
      }
      if (mailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mailRaw)) {
        sendJson(res, 400, { error: 'Please provide a valid email address or leave it blank.' });
        return;
      }

      const mail = mailRaw || `${username.toLowerCase()}@retro.local`;
      const uid = await registerArcturusUser({
        username,
        password,
        mail,
        gender,
        look,
        ip: getClientIp(req),
      });
      const sid = createSession(uid);
      sendJson(res, 200, { ok: true }, setSessionCookie(sid));
      return;
    }

    if (req.method === 'POST' && path === '/api/login') {
      if (!checkRateLimit('auth', req, 15, 60_000)) {
        sendJson(res, 429, { error: 'Too many login attempts — please wait 1 minute.' });
        return;
      }
      const b = await readJsonBodySafe(req, 32768);
      const username = String(b.username ?? '').trim();
      const password = String(b.password ?? '');
      const user = await getUserByUsername(username);
      if (!user || !verifyPassword(password, user.password)) {
        sendJson(res, 401, { error: 'Invalid Habbo name or password.' });
        return;
      }
      if (await isUserBanned(user.id)) {
        sendJson(res, 403, { error: 'This Habbo account is currently banned.' });
        return;
      }
      await issueFreshSsoTicket(user.id, getClientIp(req));
      const sid = createSession(user.id);
      sendJson(res, 200, { ok: true }, setSessionCookie(sid));
      return;
    }

    if (req.method === 'POST' && path === '/api/logout') {
      const uid = deleteSession(req);
      if (uid) {
        await issueFreshSsoTicket(uid, getClientIp(req)).catch(() => {});
      }
      sendJson(res, 200, { ok: true }, setSessionCookie('', true));
      return;
    }

    // Authenticated citizen actions
    if (req.method === 'POST' && path === '/api/settings') {
      const user = await resolveSessionUser(req);
      if (!user) {
        sendJson(res, 401, { error: 'Please sign in first.' });
        return;
      }
      const b = await readJsonBodySafe(req, 32768);
      const motto = b.motto !== undefined ? String(b.motto).trim().slice(0, 127) : user.motto;
      const gender: 'M' | 'F' = b.gender === 'F' ? 'F' : b.gender === 'M' ? 'M' : user.gender;
      const mailRaw = b.mail !== undefined ? String(b.mail).trim().slice(0, 120) : user.mail;
      if (mailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mailRaw)) {
        sendJson(res, 400, { error: 'Please enter a valid email address.' });
        return;
      }

      const newPassword = typeof b.newPassword === 'string' ? b.newPassword : '';
      if (newPassword.length > 0) {
        const currentPassword = typeof b.currentPassword === 'string' ? b.currentPassword : '';
        if (!verifyPassword(currentPassword, user.password)) {
          sendJson(res, 403, { error: 'Current password is required and must match.' });
          return;
        }
        if (newPassword.length < 8 || newPassword.length > 128) {
          sendJson(res, 400, { error: 'New password must be 8-128 characters.' });
          return;
        }
      }

      await updateUserSettingsAccount({
        user,
        motto,
        mail: mailRaw || user.mail,
        gender,
        newPassword: newPassword || undefined,
      });
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === 'POST' && path === '/api/settings/sso') {
      const user = await resolveSessionUser(req);
      if (!user) {
        sendJson(res, 401, { error: 'Please sign in first.' });
        return;
      }
      const sso = await issueFreshSsoTicket(user.id, getClientIp(req));
      sendJson(res, 200, { ok: true, sso });
      return;
    }

    if (req.method === 'POST' && path === '/api/daily-claim') {
      const user = await resolveSessionUser(req);
      if (!user) {
        sendJson(res, 401, { error: 'Please sign in first.' });
        return;
      }
      const result = await claimDailyReward(user.id);
      sendJson(res, 200, { ok: true, ...result });
      return;
    }

    if (req.method === 'POST' && path === '/api/voucher/redeem') {
      if (!checkRateLimit('voucher', req, 10, 60_000)) {
        sendJson(res, 429, { error: 'Slow down — wait a minute before trying another voucher.' });
        return;
      }
      const user = await resolveSessionUser(req);
      if (!user) {
        sendJson(res, 401, { error: 'Please sign in first.' });
        return;
      }
      const b = await readJsonBodySafe(req, 8192);
      const reward = await redeemVoucher(user.id, String(b.code ?? ''));
      sendJson(res, 200, { ok: true, reward });
      return;
    }

    if (req.method === 'POST' && path === '/api/news/comment') {
      if (!checkRateLimit('comment', req, 12, 60_000)) {
        sendJson(res, 429, { error: 'Please wait a few seconds before posting another comment.' });
        return;
      }
      const user = await resolveSessionUser(req);
      if (!user) {
        sendJson(res, 401, { error: 'Sign in to post comments.' });
        return;
      }
      const b = await readJsonBodySafe(req, 16384);
      const newsId = Math.trunc(Number(b.newsId ?? 0));
      if (!Number.isFinite(newsId) || newsId <= 0) {
        sendJson(res, 400, { error: 'Invalid newsId.' });
        return;
      }
      await addNewsComment(user, newsId, String(b.comment ?? ''));
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === 'POST' && path === '/api/forum/thread') {
      if (!checkRateLimit('forum', req, 6, 60_000)) {
        sendJson(res, 429, { error: 'You are posting too fast — please wait a minute.' });
        return;
      }
      const user = await resolveSessionUser(req);
      if (!user) {
        sendJson(res, 401, { error: 'Sign in to start a thread.' });
        return;
      }
      const b = await readJsonBodySafe(req, 32768);
      const categoryId = Math.trunc(Number(b.categoryId ?? 0));
      if (!Number.isFinite(categoryId) || categoryId <= 0) {
        sendJson(res, 400, { error: 'Invalid forum board.' });
        return;
      }
      const id = await createForumThread(user, categoryId, String(b.title ?? ''), String(b.body ?? ''));
      sendJson(res, 200, { ok: true, id });
      return;
    }

    if (req.method === 'POST' && path === '/api/forum/reply') {
      if (!checkRateLimit('forum', req, 12, 60_000)) {
        sendJson(res, 429, { error: 'You are posting too fast — please wait a minute.' });
        return;
      }
      const user = await resolveSessionUser(req);
      if (!user) {
        sendJson(res, 401, { error: 'Sign in to reply.' });
        return;
      }
      const b = await readJsonBodySafe(req, 16384);
      const threadId = Math.trunc(Number(b.threadId ?? 0));
      if (!Number.isFinite(threadId) || threadId <= 0) {
        sendJson(res, 400, { error: 'Invalid thread.' });
        return;
      }
      await addForumReply(user, threadId, String(b.body ?? ''));
      sendJson(res, 200, { ok: true });
      return;
    }

    // Staff Housekeeping API
    if (path.startsWith('/api/hk/')) {
      const admin = await resolveSessionUser(req);
      if (!admin || admin.rank < config.minStaffRank) {
        sendJson(res, 403, { error: `Staff rank >= ${config.minStaffRank} required.` });
        return;
      }

      if (req.method === 'GET' && path === '/api/hk/overview') {
        sendJson(res, 200, await getHkOverview());
        return;
      }

      if (req.method === 'GET' && path === '/api/hk/audit') {
        const logs = await queryRowsSafe<RowDataPacket>('SELECT * FROM cms_audit_logs ORDER BY id DESC LIMIT 40');
        sendJson(res, 200, { logs });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/alert') {
        const b = await readJsonBodySafe(req, 16384);
        const msg = String(b.message ?? '').trim().slice(0, 500);
        if (!msg) {
          sendJson(res, 400, { error: 'Alert message cannot be empty.' });
          return;
        }
        const r = await rconHotelAlert(msg);
        await logStaffAudit(admin, 'HOTEL_ALERT', 'ALL', msg);
        sendJson(res, 200, { ok: true, rconSent: r.ok });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/update-catalog') {
        const r = await rconUpdateCatalog();
        await logStaffAudit(admin, 'UPDATE_CATALOG', 'CATALOG', r.ok ? 'RCON OK' : 'RCON offline/disabled');
        sendJson(res, 200, { ok: true, rconSent: r.ok });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/user') {
        const b = await readJsonBodySafe(req, 32768);
        await hkUpdateUser(admin, b);
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/badge') {
        const b = await readJsonBodySafe(req, 16384);
        const uid = Math.trunc(Number(b.user_id));
        const code = String(b.code ?? '').trim().toUpperCase();
        if (!Number.isFinite(uid) || uid <= 0 || !/^[A-Z0-9_]{2,32}$/.test(code)) {
          sendJson(res, 400, { error: 'Invalid user ID or badge code.' });
          return;
        }
        await pool.execute(
          'INSERT IGNORE INTO users_badges (user_id, slot_id, badge_code) VALUES (?, 0, ?)',
          [uid, code]
        );
        void rconGiveBadge(uid, code);
        await logStaffAudit(admin, 'GIVE_BADGE', `User #${uid}`, code);
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/ban') {
        const b = await readJsonBodySafe(req, 16384);
        const username = String(b.username ?? '').trim();
        const reason = String(b.reason ?? 'Banned by Hotel Staff');
        const hours = Number(b.hours ?? 0);
        const banned = await hkBanUser(admin, username, reason, Number.isFinite(hours) ? hours : 0);
        sendJson(res, 200, { ok: true, message: `Banned ${banned}.` });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/unban') {
        const b = await readJsonBodySafe(req, 8192);
        const banId = Math.trunc(Number(b.id));
        if (!Number.isFinite(banId) || banId <= 0) {
          sendJson(res, 400, { error: 'Invalid ban ID.' });
          return;
        }
        await pool.execute('DELETE FROM bans WHERE id = ?', [banId]);
        await logStaffAudit(admin, 'UNBAN', `Ban #${banId}`, 'Removed ban record');
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/news') {
        const b = await readJsonBodySafe(req, 65536);
        const title = String(b.title ?? '').trim().slice(0, 150);
        const shortStory = String(b.short_story ?? '').trim().slice(0, 255);
        const fullStory = String(b.full_story ?? shortStory).trim().slice(0, 4000);
        const rawColor = String(b.banner_color ?? '').trim();
        const bannerColor = /^#[0-9a-fA-F]{6}$/.test(rawColor) ? rawColor : '#2f78b7';
        const rawImg = String(b.image_url ?? '').trim().slice(0, 255);
        const imageUrl = rawImg && isSafeImageUrl(rawImg) ? rawImg : '';
        if (!title) {
          sendJson(res, 400, { error: 'Article headline is required.' });
          return;
        }
        await pool.execute(
          'INSERT INTO cms_news (title, short_story, full_story, author, image_url, banner_color) VALUES (?, ?, ?, ?, ?, ?)',
          [title, shortStory, fullStory, admin.username, imageUrl, bannerColor]
        );
        await logStaffAudit(admin, 'POST_NEWS', title, 'Published news bulletin');
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/news/delete') {
        const b = await readJsonBodySafe(req, 8192);
        const id = Math.trunc(Number(b.id));
        if (!Number.isFinite(id) || id <= 0) {
          sendJson(res, 400, { error: 'Invalid news ID.' });
          return;
        }
        await pool.execute('DELETE FROM cms_news_comments WHERE news_id = ?', [id]).catch(() => {});
        await pool.execute('DELETE FROM cms_news WHERE id = ?', [id]);
        await logStaffAudit(admin, 'DELETE_NEWS', `News #${id}`, 'Deleted article');
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/forum/thread/toggle') {
        const b = await readJsonBodySafe(req, 8192);
        const id = Math.trunc(Number(b.id));
        const field = b.field === 'locked' ? 'locked' : b.field === 'pinned' ? 'pinned' : null;
        if (!Number.isFinite(id) || id <= 0 || !field) {
          sendJson(res, 400, { error: 'Invalid thread ID or field.' });
          return;
        }
        const value = await hkToggleForumThread(id, field);
        await logStaffAudit(admin, field === 'pinned' ? 'FORUM_PIN' : 'FORUM_LOCK', `Thread #${id}`, value ? 'on' : 'off');
        sendJson(res, 200, { ok: true, value });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/forum/thread/delete') {
        const b = await readJsonBodySafe(req, 8192);
        const id = Math.trunc(Number(b.id));
        if (!Number.isFinite(id) || id <= 0) {
          sendJson(res, 400, { error: 'Invalid thread ID.' });
          return;
        }
        await hkDeleteForumThread(id);
        await logStaffAudit(admin, 'FORUM_DELETE_THREAD', `Thread #${id}`, 'Deleted thread and replies');
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/forum/post/delete') {
        const b = await readJsonBodySafe(req, 8192);
        const id = Math.trunc(Number(b.id));
        if (!Number.isFinite(id) || id <= 0) {
          sendJson(res, 400, { error: 'Invalid post ID.' });
          return;
        }
        await hkDeleteForumPost(id);
        await logStaffAudit(admin, 'FORUM_DELETE_POST', `Post #${id}`, 'Deleted reply');
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/voucher') {
        const b = await readJsonBodySafe(req, 16384);
        const code = String(b.code ?? '').trim().toUpperCase();
        const credits = Math.max(0, Math.min(10_000_000, Math.trunc(Number(b.credits ?? 0) || 0)));
        const duckets = Math.max(0, Math.min(10_000_000, Math.trunc(Number(b.duckets ?? 0) || 0)));
        const diamonds = Math.max(0, Math.min(1_000_000, Math.trunc(Number(b.diamonds ?? 0) || 0)));
        const badgeCode = String(b.badge_code ?? '').trim().toUpperCase().slice(0, 32);
        const maxUses = Math.max(1, Math.min(100_000, Math.trunc(Number(b.max_uses ?? 100) || 100)));
        if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
          sendJson(res, 400, { error: 'Voucher code must be 3-40 uppercase letters/numbers/_/-.' });
          return;
        }
        await pool.execute(
          `INSERT INTO cms_vouchers (code, credits, duckets, diamonds, badge_code, max_uses, created_by)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [code, credits, duckets, diamonds, badgeCode, maxUses, admin.username]
        );
        await logStaffAudit(admin, 'CREATE_VOUCHER', code, `${credits}c ${duckets}px ${diamonds}d max=${maxUses}`);
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/voucher/delete') {
        const b = await readJsonBodySafe(req, 8192);
        const id = Math.trunc(Number(b.id));
        if (!Number.isFinite(id) || id <= 0) {
          sendJson(res, 400, { error: 'Invalid voucher ID.' });
          return;
        }
        await pool.execute('DELETE FROM cms_voucher_redemptions WHERE voucher_id = ?', [id]).catch(() => {});
        await pool.execute('DELETE FROM cms_vouchers WHERE id = ?', [id]);
        await logStaffAudit(admin, 'DELETE_VOUCHER', `Voucher #${id}`, 'Deleted voucher');
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/event') {
        const b = await readJsonBodySafe(req, 16384);
        const title = String(b.title ?? '').trim().slice(0, 120);
        const description = String(b.description ?? '').trim().slice(0, 300);
        const hostName = String(b.host_name ?? admin.username).trim().slice(0, 32);
        const roomName = String(b.room_name ?? 'Event Arena').trim().slice(0, 96);
        const startsAt = String(b.starts_at ?? 'Soon').trim().slice(0, 64);
        const prizeText = String(b.prize_text ?? 'Credits & Badge').trim().slice(0, 96);
        const badgeCode = String(b.badge_code ?? '').trim().toUpperCase().slice(0, 32);
        if (!title) {
          sendJson(res, 400, { error: 'Event title is required.' });
          return;
        }
        await pool.execute(
          `INSERT INTO cms_events (title, description, host_name, room_name, starts_at, prize_text, badge_code)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [title, description, hostName, roomName, startsAt, prizeText, badgeCode]
        );
        await logStaffAudit(admin, 'CREATE_EVENT', title, `${startsAt} in ${roomName}`);
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && path === '/api/hk/event/delete') {
        const b = await readJsonBodySafe(req, 8192);
        const id = Math.trunc(Number(b.id));
        if (!Number.isFinite(id) || id <= 0) {
          sendJson(res, 400, { error: 'Invalid event ID.' });
          return;
        }
        await pool.execute('DELETE FROM cms_events WHERE id = ?', [id]);
        await logStaffAudit(admin, 'DELETE_EVENT', `Event #${id}`, 'Deleted event');
        sendJson(res, 200, { ok: true });
        return;
      }

      sendJson(res, 404, { error: 'Housekeeping endpoint not found.' });
      return;
    }

    sendJson(res, 404, { error: 'Not Found' });
  } catch (err) {
    if (err instanceof HttpBodyError || err instanceof AppError) {
      sendJson(res, err.status, { error: err.message });
      return;
    }
    console.error('[CMS]', err);
    sendJson(res, 500, { error: 'Internal server error.' });
  }
}
