import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction): void {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';
  if (env.NODE_ENV === 'development') {
    console.error('[Error]', err);
  }
  res.status(status).json({
    success: false,
    message,
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({ success: false, message: `Ruta no encontrada: ${req.method} ${req.path}` });
}
