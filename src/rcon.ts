import net from 'node:net';
import { config } from './config.js';

export interface RconResult {
  ok: boolean;
  sent: boolean;
  response?: string;
}

export function isRconEnabled(): boolean {
  return config.rcon.host.length > 0;
}

export function sendRcon(key: string, data: Record<string, unknown>): Promise<RconResult> {
  if (!isRconEnabled()) {
    return Promise.resolve({ ok: false, sent: false });
  }

  return new Promise((resolve) => {
    let settled = false;
    let buffer = '';
    const socket = net.createConnection({ host: config.rcon.host, port: config.rcon.port });

    const done = (res: RconResult) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(res);
    };

    socket.setTimeout(config.rcon.timeoutMs);

    socket.on('connect', () => {
      socket.write(JSON.stringify({ key, data }));
    });

    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      if (buffer.includes('}') || buffer.length > 4096) {
        done({ ok: true, sent: true, response: buffer.trim() });
      }
    });

    socket.on('end', () => {
      done({ ok: true, sent: true, response: buffer.trim() });
    });

    socket.on('timeout', () => done({ ok: false, sent: false }));
    socket.on('error', () => done({ ok: false, sent: false }));
  });
}

export const rconHotelAlert = (message: string, url = '') =>
  sendRcon('hotelalert', url ? { message, url } : { message });

export const rconGiveCredits = (userId: number, credits: number) =>
  sendRcon('givecredits', { user_id: userId, credits });

export const rconGivePoints = (userId: number, type: number, points: number) =>
  sendRcon('givepoints', { user_id: userId, type, points });

export const rconGiveBadge = (userId: number, badge: string) =>
  sendRcon('givebadge', { user_id: userId, badge });

export const rconSetMotto = (userId: number, motto: string) =>
  sendRcon('setmotto', { user_id: userId, motto });

export const rconDisconnect = (userId: number) =>
  sendRcon('disconnect', { user_id: userId });

export const rconUpdateCatalog = () =>
  sendRcon('updatecatalog', {});
