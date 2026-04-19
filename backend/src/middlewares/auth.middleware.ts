import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthRequest, AuthPayload, UserRole } from '../types';
import { unauthorized, forbidden } from '../utils/response';

export function authenticate(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    unauthorized(res);
    return;
  }
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, env.JWT.secret) as AuthPayload;
    req.user = payload;
    next();
  } catch {
    unauthorized(res, 'Token inválido o expirado');
  }
}

export function authorize(...roles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) { unauthorized(res); return; }
    if (!roles.includes(req.user.role as UserRole)) {
      forbidden(res, 'No tienes permisos para esta acción');
      return;
    }
    next();
  };
}
