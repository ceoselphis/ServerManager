import { db } from '../config/database';
import { Credential } from '../types';
import { encrypt, decrypt } from '../utils/crypto';

export class CredentialService {
  async findAll(userId: string): Promise<Omit<Credential, 'password_enc'>[]> {
    const rows = await db.query<Credential>(`
      SELECT c.*, s.nombre AS server_nombre
      FROM credentials c
      LEFT JOIN proxmox_servers s ON s.id = c.server_id
      ORDER BY c.name
    `);
    return rows.map(({ password_enc, ...rest }) => rest as any);
  }

  async findById(id: string): Promise<Credential | null> {
    return db.queryOne<Credential>('SELECT * FROM credentials WHERE id = $1', [id]);
  }

  async create(data: Partial<Credential> & { password_plain: string }, createdBy: string): Promise<Credential> {
    const password_enc = encrypt(data.password_plain);
    const row = await db.queryOne<Credential>(`
      INSERT INTO credentials (name, username, password_enc, url, category, server_id, notas, created_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *
    `, [
      data.name, data.username ?? null, password_enc,
      data.url ?? null, data.category ?? 'general',
      data.server_id ?? null, data.notas ?? null, createdBy,
    ]);
    return row!;
  }

  async update(id: string, data: Partial<Credential> & { password_plain?: string }): Promise<Credential | null> {
    const current = await this.findById(id);
    if (!current) return null;
    const password_enc = data.password_plain ? encrypt(data.password_plain) : current.password_enc;
    return db.queryOne<Credential>(`
      UPDATE credentials SET
        name        = COALESCE($2, name),
        username    = COALESCE($3, username),
        password_enc = $4,
        url         = COALESCE($5, url),
        category    = COALESCE($6, category),
        server_id   = COALESCE($7, server_id),
        notas       = COALESCE($8, notas)
      WHERE id = $1 RETURNING *
    `, [id, data.name, data.username, password_enc, data.url, data.category, data.server_id, data.notas]);
  }

  async delete(id: string): Promise<void> {
    await db.query('DELETE FROM credentials WHERE id = $1', [id]);
  }

  async reveal(id: string): Promise<string | null> {
    const row = await db.queryOne<{ password_enc: string }>(
      'SELECT password_enc FROM credentials WHERE id = $1', [id]
    );
    if (!row) return null;
    return decrypt(row.password_enc);
  }
}

export const credentialService = new CredentialService();
