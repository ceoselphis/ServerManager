import { Response } from 'express';
import { ApiResponse } from '../types';

export function ok<T>(res: Response, data: T, message?: string, meta?: ApiResponse['meta']): void {
  const body: ApiResponse<T> = { success: true, data, message, meta };
  res.status(200).json(body);
}

export function created<T>(res: Response, data: T, message?: string): void {
  res.status(201).json({ success: true, data, message } as ApiResponse<T>);
}

export function noContent(res: Response): void {
  res.status(204).send();
}

export function badRequest(res: Response, message: string, errors?: string[]): void {
  res.status(400).json({ success: false, message, errors } as ApiResponse);
}

export function unauthorized(res: Response, message = 'No autorizado'): void {
  res.status(401).json({ success: false, message } as ApiResponse);
}

export function forbidden(res: Response, message = 'Acceso denegado'): void {
  res.status(403).json({ success: false, message } as ApiResponse);
}

export function notFound(res: Response, message = 'Recurso no encontrado'): void {
  res.status(404).json({ success: false, message } as ApiResponse);
}

export function serverError(res: Response, message = 'Error interno del servidor'): void {
  res.status(500).json({ success: false, message } as ApiResponse);
}
