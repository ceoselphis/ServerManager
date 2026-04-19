import { Request, Response } from 'express';
import { z } from 'zod';
import { authService } from '../services/auth.service';
import { AuthRequest } from '../types';
import { ok, badRequest, unauthorized, serverError } from '../utils/response';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export class AuthController {
  async login(req: Request, res: Response): Promise<void> {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      badRequest(res, 'Datos inválidos', parsed.error.errors.map((e) => e.message));
      return;
    }
    const { email, password } = parsed.data;
    const user = await authService.validateUser(email, password);
    if (!user) {
      unauthorized(res, 'Credenciales incorrectas');
      return;
    }
    const accessToken = authService.generateAccessToken(user);
    const refreshToken = await authService.generateRefreshToken(user.id);
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    ok(res, {
      accessToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    }, 'Sesión iniciada');
  }

  async refresh(req: Request, res: Response): Promise<void> {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) { unauthorized(res, 'Refresh token requerido'); return; }
    const result = await authService.refreshAccessToken(token);
    if (!result) { unauthorized(res, 'Refresh token inválido o expirado'); return; }
    ok(res, {
      accessToken: result.accessToken,
      user: { id: result.user.id, name: result.user.name, email: result.user.email, role: result.user.role },
    });
  }

  async logout(req: AuthRequest, res: Response): Promise<void> {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (token) await authService.revokeRefreshToken(token);
    res.clearCookie('refreshToken');
    ok(res, null, 'Sesión cerrada');
  }

  async me(req: AuthRequest, res: Response): Promise<void> {
    ok(res, req.user);
  }
}

export const authController = new AuthController();
