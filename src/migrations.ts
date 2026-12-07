import { pool } from './db.js';

const STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS cms_news (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    short_story VARCHAR(255) NOT NULL DEFAULT '',
    full_story TEXT NOT NULL,
    author VARCHAR(32) NOT NULL DEFAULT 'Staff',
    image_url VARCHAR(255) NOT NULL DEFAULT '',
    banner_color VARCHAR(16) NOT NULL DEFAULT '#2f78b7',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_news_comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    news_id INT NOT NULL,
    user_id INT NOT NULL,
    username VARCHAR(32) NOT NULL,
    look VARCHAR(255) NOT NULL DEFAULT '',
    comment VARCHAR(300) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_cms_news_comments_news (news_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    description VARCHAR(300) NOT NULL DEFAULT '',
    host_name VARCHAR(32) NOT NULL DEFAULT 'Staff',
    room_name VARCHAR(96) NOT NULL DEFAULT 'Event Arena',
    starts_at VARCHAR(64) NOT NULL DEFAULT 'Soon',
    prize_text VARCHAR(96) NOT NULL DEFAULT 'Credits & Badge',
    badge_code VARCHAR(32) NOT NULL DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_vouchers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    credits INT NOT NULL DEFAULT 0,
    duckets INT NOT NULL DEFAULT 0,
    diamonds INT NOT NULL DEFAULT 0,
    badge_code VARCHAR(32) NOT NULL DEFAULT '',
    max_uses INT NOT NULL DEFAULT 100,
    uses_count INT NOT NULL DEFAULT 0,
    expires_at DATETIME NULL,
    created_by VARCHAR(32) NOT NULL DEFAULT 'Admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_voucher_redemptions (
    voucher_id INT NOT NULL,
    user_id INT NOT NULL,
    redeemed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (voucher_id, user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_daily_claims (
    user_id INT PRIMARY KEY,
    last_claim_date VARCHAR(16) NOT NULL,
    streak INT NOT NULL DEFAULT 1,
    total_claims INT NOT NULL DEFAULT 1,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_forum_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(64) NOT NULL,
    description VARCHAR(255) NOT NULL DEFAULT '',
    icon VARCHAR(16) NOT NULL DEFAULT 'chat',
    staff_only TINYINT(1) NOT NULL DEFAULT 0,
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_forum_threads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    user_id INT NOT NULL,
    username VARCHAR(32) NOT NULL,
    look VARCHAR(255) NOT NULL DEFAULT '',
    title VARCHAR(120) NOT NULL,
    body TEXT NOT NULL,
    pinned TINYINT(1) NOT NULL DEFAULT 0,
    locked TINYINT(1) NOT NULL DEFAULT 0,
    replies_count INT NOT NULL DEFAULT 0,
    views INT NOT NULL DEFAULT 0,
    last_reply_by VARCHAR(32) NOT NULL DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_reply_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_cms_forum_threads_cat (category_id, pinned, last_reply_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_forum_posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    thread_id INT NOT NULL,
    user_id INT NOT NULL,
    username VARCHAR(32) NOT NULL,
    look VARCHAR(255) NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_cms_forum_posts_thread (thread_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    staff_id INT NOT NULL,
    staff_name VARCHAR(32) NOT NULL,
    action VARCHAR(32) NOT NULL,
    target_name VARCHAR(64) NOT NULL DEFAULT '',
    detail VARCHAR(255) NOT NULL DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Seed initial classic Habbo retro content only when empty
  `INSERT INTO cms_news (title, short_story, full_story, author, banner_color)
   SELECT 'Welcome to Classic Habbo Hotel!',
          'Check into the Welcome Lounge, build dream rooms, collect rares, and join live events.',
          'Welcome Habbos! Create your room, trade rares in Trade City, earn achievements and respects, snap memories with the in-game Camera, and claim daily reward streaks right here from your Passport.',
          'Admin', '#2f78b7'
   FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM cms_news LIMIT 1)`,

  `INSERT INTO cms_news (title, short_story, full_story, author, banner_color)
   SELECT 'The Hotel Forum is open & Welcome Voucher live!',
          'Join the discussion on the new Forum and redeem code WELCOME2026 in Account.',
          'Head to Community -> Forum to share room builds, ask for help, and suggest new features. New Habbos can also redeem starter voucher code WELCOME2026 from the Account page for bonus Credits, Duckets, and Diamonds!',
          'Admin', '#d97706'
   FROM DUAL WHERE (SELECT COUNT(*) FROM cms_news) < 2`,

  `INSERT INTO cms_news (title, short_story, full_story, author, banner_color)
   SELECT 'Weekend Events: Falling Furni, Fridge Game & Room of the Week!',
          'Win rare trophies, Diamonds, and exclusive event badges hosted daily by Hotel Staff.',
          'Check the Events page for the latest room hosts, start times, and prizes. Follow The Habbo Way, invite your friends, and enter your best build for Room of the Week!',
          'Admin', '#008c45'
   FROM DUAL WHERE (SELECT COUNT(*) FROM cms_news) < 3`,

  `INSERT INTO cms_events (title, description, host_name, room_name, starts_at, prize_text, badge_code)
   SELECT * FROM (
     SELECT 'Falling Furni Frenzy', 'Grab a seat when the furni stops dropping! Last Habbo standing wins.', 'Staff', 'Event Arena', 'Daily 20:00 UTC', '250 Credits + Trophy', 'EVT01' UNION ALL
     SELECT 'Classic Fridge Game', 'Pick carefully from the fridge — carrots live, watermelons get kicked!', 'Staff', 'Classic Fridge', 'Fri 21:00 UTC', '150 Credits + Badge', 'EVT02' UNION ALL
     SELECT 'Room of the Week', 'Tag your best decorated room [ROTW] for staff judging on Sunday.', 'Staff', 'Your Room!', 'Sundays 19:00 UTC', 'Rare Dragon + Diamonds', 'ROTW1' UNION ALL
     SELECT 'Habbo Trivia Night', 'Test your retro furniture and Habbo history knowledge.', 'Staff', 'Theatredome', 'Sat 20:00 UTC', '200 Credits + Duckets', 'TRV01'
   ) AS seed_events
   WHERE NOT EXISTS (SELECT 1 FROM cms_events LIMIT 1)`,

  `INSERT INTO cms_forum_categories (name, description, icon, staff_only, sort_order)
   SELECT * FROM (
     SELECT 'Hotel Announcements' AS name, 'Official news and updates from the Hotel Staff team.' AS description, 'news' AS icon, 1 AS staff_only, 1 AS sort_order UNION ALL
     SELECT 'General Discussion', 'Chat about anything Habbo — meet new friends and hang out.', 'chat', 0, 2 UNION ALL
     SELECT 'Room Building & Showcases', 'Show off your builds, share tips and find inspiration.', 'build', 0, 3 UNION ALL
     SELECT 'Help & Support', 'Stuck? Ask the community and staff for a hand.', 'help', 0, 4 UNION ALL
     SELECT 'Suggestions & Feedback', 'Ideas for new furni, events and features.', 'idea', 0, 5 UNION ALL
     SELECT 'Off Topic', 'Music, games, school, life — anything goes (within The Habbo Way).', 'fun', 0, 6
   ) AS seed_forum_categories
   WHERE NOT EXISTS (SELECT 1 FROM cms_forum_categories LIMIT 1)`,

  `INSERT INTO cms_forum_threads (category_id, user_id, username, title, body, pinned, locked, last_reply_by)
   SELECT c.id, 0, 'Hotel Staff', 'Welcome to the Hotel Forum — read first!',
          'Welcome to the official forum! Please keep posts friendly and follow The Habbo Way. No scamming, no sharing passwords, and no spam. Staff may pin, lock or remove threads that break the rules. Have fun!',
          1, 1, 'Hotel Staff'
   FROM cms_forum_categories c
   WHERE c.name = 'Hotel Announcements' AND NOT EXISTS (SELECT 1 FROM cms_forum_threads LIMIT 1)
   LIMIT 1`,

  `INSERT INTO cms_forum_threads (category_id, user_id, username, title, body, last_reply_by)
   SELECT c.id, 0, 'Hotel Staff', 'Introduce yourself!',
          'New to the hotel? Say hi, tell us your favourite room and what you love building.',
          'Hotel Staff'
   FROM cms_forum_categories c
   WHERE c.name = 'General Discussion' AND (SELECT COUNT(*) FROM cms_forum_threads) < 2
   LIMIT 1`,

  `INSERT IGNORE INTO cms_vouchers (code, credits, duckets, diamonds, badge_code, max_uses, created_by)
   VALUES ('WELCOME2026', 500, 250, 10, 'HBB01', 1000, 'System')`,
];

export async function runCmsMigrations(): Promise<void> {
  if (process.env.SKIP_MIGRATIONS === '1') return;
  for (const sql of STATEMENTS) {
    await pool.execute(sql);
  }
}
