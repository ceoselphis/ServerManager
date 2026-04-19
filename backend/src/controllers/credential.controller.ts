import { Response } from 'express';
import { z } from 'zod';
import { credentialService } from '../services/credential.service';
import { AuthRequest } from '../types';
import { ok, created, noContent, badRequest, notFound, forbidden } from '../utils/response';

const credSchema = z.object({
  name:           z.string().min(1).max(150),
  username:       z.string().max(150).optional().nullable(),
  password_plain: z.string().min(1),
  url:            z.string().max(500).optional().nullable(),
  category:       z.string().max(80).optional(),
  server_id:      z.string().uuid().optional().nullable(),
  notas:          z.string().optional().nullable(),
});

export class CredentialController {
  async getAll(req: AuthRequest, res: Response): Promise<void> {
    ok(res, await credentialService.findAll(req.user!.userId));
  }

  async getById(req: AuthRequest, res: Response): Promise<void> {
    const c = await credentialService.findById(req.params.id);
    if (!c) { notFound(res, 'Credencial no encontrada'); return; }
    const { password_enc, ...safe } = c as any;
    ok(res, safe);
  }

  async reveal(req: AuthRequest, res: Response): Promise<void> {
    const password = await credentialService.reveal(req.params.id);
    if (password === null) { notFound(res, 'Credencial no encontrada'); return; }
    ok(res, { password });
  }

  async create(req: AuthRequest, res: Response): Promise<void> {
    const parsed = credSchema.safeParse(req.body);
    if (!parsed.success) { badRequest(res, 'Datos inválidos', parsed.error.errors.map((e) => e.message)); return; }
    const cred = await credentialService.create(parsed.data as any, req.user!.userId);
    const { password_enc, ...safe } = cred as any;
    created(res, safe, 'Credencial guardada');
  }

  async update(req: AuthRequest, res: Response): Promise<void> {
    const parsed = credSchema.partial().safeParse(req.body);
    if (!parsed.success) { badRequest(res, 'Datos inválidos', parsed.error.errors.map((e) => e.message)); return; }
    const cred = await credentialService.update(req.params.id, parsed.data as any);
    if (!cred) { notFound(res, 'Credencial no encontrada'); return; }
    const { password_enc, ...safe } = cred as any;
    ok(res, safe, 'Credencial actualizada');
  }

  async delete(req: AuthRequest, res: Response): Promise<void> {
    const cred = await credentialService.findById(req.params.id);
    if (!cred) { notFound(res, 'Credencial no encontrada'); return; }
    await credentialService.delete(req.params.id);
    noContent(res);
  }
}

export const credentialController = new CredentialController();
