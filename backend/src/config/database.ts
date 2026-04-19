import { Pool, PoolClient } from 'pg';
import { env } from './env';

class Database {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      ...env.DB,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    this.pool.on('error', (err) => {
      console.error('[DB] Unexpected error on idle client', err);
    });
  }

  async query<T = any>(text: string, params?: any[]): Promise<T[]> {
    const start = Date.now();
    const res = await this.pool.query(text, params);
    const duration = Date.now() - start;
    if (env.NODE_ENV === 'development') {
      console.log(`[DB] query=${text.substring(0, 60)} duration=${duration}ms rows=${res.rowCount}`);
    }
    return res.rows as T[];
  }

  async queryOne<T = any>(text: string, params?: any[]): Promise<T | null> {
    const rows = await this.query<T>(text, params);
    return rows[0] ?? null;
  }

  async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }

  async transaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.getClient();
    try {
      await client.query('BEGIN');
      const result = await fn(client);
      await client.query('COMMIT');
      return result;
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  async connect(): Promise<void> {
    const client = await this.pool.connect();
    client.release();
    console.log('[DB] Connected to PostgreSQL:', env.DB.database);
  }
}

export const db = new Database();
