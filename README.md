# Habbo Retro CMS (Arcturus Morningstar)

Standalone Classic Habbo Retro CMS & Staff Housekeeping built with **Node.js 20+**, **TypeScript**, and **MariaDB/MySQL** specifically for **Arcturus Morningstar** + **Nitro React**.

## Features
- **Classic Habbo Aesthetic**: Sky header with pixel clouds & skyline, beveled `.habbo-box` cards, chunky `.hbtn` buttons, responsive grid, and real Habbo avatar/badge imaging with SVG fallbacks.
- **Arcturus Morningstar Native Schema**:
  - Compatible with existing PHP `$2y$` / `$2a$` / `$2b$` bcrypt passwords (and `scrypt:` hashes).
  - Reads & writes `users`, `users_currency` (Duckets & Diamonds), `users_settings` (achievement score, respects, online time, HC expiry), `users_badges`, `permissions`, `rooms`, `guilds`, `guilds_members`, `messenger_friendships`, `camera_web`, and `bans`.
  - Issues fresh `auth_ticket` SSO strings and opens Nitro React via `${CLIENT_URL}/?sso=...`.
- **Retro Community & Forum Features**:
  - **Home**: Featured News Carousel, Passport Check-In (Gender + 4 starter looks), Daily Reward Streak (Day 1–7 escalating Credits/Duckets/Diamonds), Staff Picks & Popular Rooms, Latest Forum Discussions, Who's Online & Retro Tips, News Archive with live comments.
  - **Community**: Sub-page switcher for **Community Hub** (Groups/Guilds, Newest Habbos, In-Game Camera Photos), **Staff Team** (grouped by `permissions.rank_name`), **Online Habbos**, and **Forum**, plus an inline **Habbo Finder** profile search and Habbo Home profile modal.
  - **Forum**: Multiple discussion boards (`Hotel Announcements` staff-only, `General Discussion`, `Room Building & Showcases`, `Help & Support`, `Suggestions & Feedback`, `Off Topic`), thread creation, replies, breadcrumbs, view counts, and staff pin/lock/delete controls.
  - **Events & Rules**: Dedicated **Events** calendar page plus subtle **The Habbo Way** modal links in the footer, Home tips, Events, and Forum.
  - **Account**: Habbo Card, Settings (motto, email, gender, password), Voucher Code Redeemer (`WELCOME2026` seeded by default), SSO ticket reveal & rotation, Badges, Friends, Rooms, Groups.
  - **Staff Housekeeping (`rank >= MIN_STAFF_RANK`)**: Optional TCP RCON hotel alerts & catalog reload, News & Events publisher, Bans/Unbans + Audit Log, Users/Currencies/Badge manager, and **Forum & Vouchers** moderation/management.

## Quick Start

```bash
cp .env.example .env
# Edit .env with your Arcturus MariaDB/MySQL host, credentials, and CLIENT_URL
npm install
npm run build
npm start
```

On first start, add-on `cms_*` tables (`cms_news`, `cms_news_comments`, `cms_events`, `cms_vouchers`, `cms_voucher_redemptions`, `cms_daily_claims`, `cms_forum_categories`, `cms_forum_threads`, `cms_forum_posts`, `cms_audit_logs`) are created automatically and seeded only if empty. You can also import `sql/cms_tables.sql` manually and set `SKIP_MIGRATIONS=1`.

### Docker Compose

```bash
cp .env.example .env
# Set DB_HOST=host.docker.internal (or your MariaDB service hostname) in .env
docker compose up -d --build
```

### Optional Arcturus RCON
Set `RCON_HOST` and `RCON_PORT` (default `3001`) in `.env`, and add your CMS host/container IP to Arcturus `config.ini` `rcon.allowed` to enable live in-game Hotel Alerts, badge/currency pushes, motto updates, disconnects on ban, and catalog reloads.
