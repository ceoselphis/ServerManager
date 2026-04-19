import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/database';
import { env } from '../config/env';
import { User, AuthPayload } from '../types';

export class AuthService {
  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await db.queryOne<User>(
      'SELECT * FROM users WHERE email = $1 AND is_active = TRUE',
      [email.toLowerCase()]
    );
    if (!user) return null;
    const valid = await bcrypt.compare(password, user.password);
    return valid ? user : null;
  }

  generateAccessToken(user: User): string {
    const payload: AuthPayload = { userId: user.id, email: user.email, role: user.role };
    return jwt.sign(payload, env.JWT.secret, { expiresIn: env.JWT.expiresIn as any });
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await db.query(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [userId, token, expiresAt]
    );
    return token;
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; user: User } | null> {
    const row = await db.queryOne<{ user_id: string; expires_at: Date }>(
      'SELECT user_id, expires_at FROM refresh_tokens WHERE token = $1',
      [refreshToken]
    );
    if (!row) return null;
    if (new Date() > new Date(row.expires_at)) {
      await db.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
      return null;
    }
    const user = await db.queryOne<User>('SELECT * FROM users WHERE id = $1 AND is_active = TRUE', [row.user_id]);
    if (!user) return null;
    const accessToken = this.generateAccessToken(user);
    return { accessToken, user };
  }

  async revokeRefreshToken(token: string): Promise<void> {
    await db.query('DELETE FROM refresh_tokens WHERE token = $1', [token]);
  }

  async revokeAllUserTokens(userId: string): Promise<void> {
    await db.query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);
  }
}

export const authService = new AuthService();
