-- Optional reference schema for CMS add-on tables.
-- These tables are also created automatically on startup unless SKIP_MIGRATIONS=1.

CREATE TABLE IF NOT EXISTS cms_news (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  short_story VARCHAR(255) NOT NULL DEFAULT '',
  full_story TEXT NOT NULL,
  author VARCHAR(32) NOT NULL DEFAULT 'Staff',
  image_url VARCHAR(255) NOT NULL DEFAULT '',
  banner_color VARCHAR(16) NOT NULL DEFAULT '#2f78b7',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_news_comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  news_id INT NOT NULL,
  user_id INT NOT NULL,
  username VARCHAR(32) NOT NULL,
  look VARCHAR(255) NOT NULL DEFAULT '',
  comment VARCHAR(300) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_cms_news_comments_news (news_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  description VARCHAR(300) NOT NULL DEFAULT '',
  host_name VARCHAR(32) NOT NULL DEFAULT 'Staff',
  room_name VARCHAR(96) NOT NULL DEFAULT 'Event Arena',
  starts_at VARCHAR(64) NOT NULL DEFAULT 'Soon',
  prize_text VARCHAR(96) NOT NULL DEFAULT 'Credits & Badge',
  badge_code VARCHAR(32) NOT NULL DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_vouchers (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_voucher_redemptions (
  voucher_id INT NOT NULL,
  user_id INT NOT NULL,
  redeemed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (voucher_id, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_daily_claims (
  user_id INT PRIMARY KEY,
  last_claim_date VARCHAR(16) NOT NULL,
  streak INT NOT NULL DEFAULT 1,
  total_claims INT NOT NULL DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_forum_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  description VARCHAR(255) NOT NULL DEFAULT '',
  icon VARCHAR(16) NOT NULL DEFAULT 'chat',
  staff_only TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_forum_threads (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_forum_posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  thread_id INT NOT NULL,
  user_id INT NOT NULL,
  username VARCHAR(32) NOT NULL,
  look VARCHAR(255) NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_cms_forum_posts_thread (thread_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  staff_id INT NOT NULL,
  staff_name VARCHAR(32) NOT NULL,
  action VARCHAR(32) NOT NULL,
  target_name VARCHAR(64) NOT NULL DEFAULT '',
  detail VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
