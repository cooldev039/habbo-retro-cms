import 'dotenv/config';
import { randomBytes } from 'node:crypto';

function intEnv(name: string, fallback: number, min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(parsed)));
}

function strEnv(name: string, fallback: string): string {
  const raw = process.env[name];
  if (raw === undefined) return fallback;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

export const config = {
  port: intEnv('PORT', 8080, 1, 65535),
  host: strEnv('HOST', '0.0.0.0'),
  isProd: process.env.NODE_ENV === 'production',
  hotelName: strEnv('HOTEL_NAME', 'Habbo'),
  hotelTag: strEnv('HOTEL_TAG', 'CLASSIC'),
  hotelDescription: strEnv('HOTEL_DESCRIPTION', 'Classic Habbo Retro Hotel powered by Arcturus Morningstar'),
  clientUrl: strEnv('CLIENT_URL', 'http://127.0.0.1:1080').replace(/\/+$/, ''),
  avatarImagerUrl: strEnv('AVATAR_IMAGER_URL', 'https://www.habbo.com/habbo-imaging/avatarimage').replace(/\/+$/, ''),
  badgeImageUrl: strEnv('BADGE_IMAGE_URL', 'http://127.0.0.1:8081/c_images/album1584').replace(/\/+$/, ''),
  furniIconUrl: strEnv('FURNI_ICON_URL', 'http://127.0.0.1:8081/dcr/hof_furni/icons').replace(/\/+$/, ''),
  db: {
    host: strEnv('DB_HOST', '127.0.0.1'),
    port: intEnv('DB_PORT', 3306, 1, 65535),
    user: strEnv('DB_USER', 'root'),
    password: process.env.DB_PASS ?? '',
    database: strEnv('DB_NAME', 'arcturus'),
  },
  currencies: {
    ducketsType: intEnv('CURRENCY_DUCKETS_TYPE', 0, 0, 1000),
    diamondsType: intEnv('CURRENCY_DIAMONDS_TYPE', 5, 0, 1000),
  },
  starter: {
    credits: intEnv('STARTER_CREDITS', 2500, 0, 10_000_000),
    duckets: intEnv('STARTER_DUCKETS', 500, 0, 10_000_000),
    diamonds: intEnv('STARTER_DIAMONDS', 25, 0, 1_000_000),
    motto: strEnv('STARTER_MOTTO', 'Welcome to the hotel!').slice(0, 127),
  },
  minStaffRank: intEnv('MIN_STAFF_RANK', 5, 1, 20),
  daily: {
    credits: intEnv('DAILY_REWARD_CREDITS', 250, 0, 1_000_000),
    duckets: intEnv('DAILY_REWARD_DUCKETS', 50, 0, 1_000_000),
    streakDiamonds: intEnv('DAILY_REWARD_STREAK_DIAMONDS', 10, 0, 100_000),
  },
  rcon: {
    host: (process.env.RCON_HOST ?? '').trim(),
    port: intEnv('RCON_PORT', 3001, 1, 65535),
    timeoutMs: intEnv('RCON_TIMEOUT_MS', 2500, 300, 15000),
  },
  sessionSecret: strEnv('SESSION_SECRET', randomBytes(32).toString('hex')),
};
