import mysql, { type PoolConnection, type RowDataPacket } from 'mysql2/promise';
import { config } from './config.js';

export type SqlValue = string | number | boolean | null;

export const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
});

export async function queryRowsSafe<T extends RowDataPacket>(
  sql: string,
  params: SqlValue[] = []
): Promise<T[]> {
  try {
    const [rows] = await pool.execute<T[]>(sql, params);
    return rows;
  } catch {
    return [];
  }
}

export async function withTransaction<T>(fn: (conn: PoolConnection) => Promise<T>): Promise<T> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const out = await fn(conn);
    await conn.commit();
    return out;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}
