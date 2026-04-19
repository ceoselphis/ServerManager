import { Response } from 'express';
import { z } from 'zod';
import { serverService } from '../services/server.service';
import { AuthRequest } from '../types';
import { ok, created, noContent, badRequest, notFound, serverError } from '../utils/response';

const serverSchema = z.object({
  prefijo_nas:    z.string().max(50).optional(),
  nombre:         z.string().min(1).max(150),
  ip:             z.string().min(7).max(45),
  ubicacion:      z.string().max(150).optional(),
  proveedor:      z.string().max(150).optional(),
  costo:          z.number().min(0).optional(),
  costo_ip:       z.number().min(0).optional(),
  cantidad_ips:   z.number().int().min(0).optional(),
  fecha_contrato: z.string().optional().nullable(),
  notas:          z.string().optional().nullable(),
});

export class ServerController {
  async getAll(req: AuthRequest, res: Response): Promise<void> {
    const servers = await serverService.findAll();
    ok(res, servers);
  }

  async getSummary(req: AuthRequest, res: Response): Promise<void> {
    const summary = await serverService.getSummary();
    ok(res, summary);
  }

  async getById(req: AuthRequest, res: Response): Promise<void> {
    const server = await serverService.getWithVMs(req.params.id);
    if (!server) { notFound(res, 'Servidor no encontrado'); return; }
    ok(res, server);
  }

  async create(req: AuthRequest, res: Response): Promise<void> {
    const parsed = serverSchema.safeParse(req.body);
    if (!parsed.success) { badRequest(res, 'Datos inválidos', parsed.error.errors.map((e) => e.message)); return; }
    const server = await serverService.create(parsed.data);
    created(res, server, 'Servidor creado');
  }

  async update(req: AuthRequest, res: Response): Promise<void> {
    const parsed = serverSchema.partial().safeParse(req.body);
    if (!parsed.success) { badRequest(res, 'Datos inválidos', parsed.error.errors.map((e) => e.message)); return; }
    const server = await serverService.update(req.params.id, parsed.data);
    if (!server) { notFound(res, 'Servidor no encontrado'); return; }
    ok(res, server, 'Servidor actualizado');
  }

  async delete(req: AuthRequest, res: Response): Promise<void> {
    const existing = await serverService.findById(req.params.id);
    if (!existing) { notFound(res, 'Servidor no encontrado'); return; }
    await serverService.delete(req.params.id);
    ok(res, null, 'Servidor desactivado');
  }

  async hardDelete(req: AuthRequest, res: Response): Promise<void> {
    const existing = await serverService.findById(req.params.id);
    if (!existing) { notFound(res, 'Servidor no encontrado'); return; }
    await serverService.hardDelete(req.params.id);
    noContent(res);
  }
}

export const serverController = new ServerController();
