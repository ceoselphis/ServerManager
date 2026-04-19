import { Response } from 'express';
import { z } from 'zod';
import { vmService } from '../services/vm.service';
import { AuthRequest } from '../types';
import { ok, created, noContent, badRequest, notFound } from '../utils/response';

const vmSchema = z.object({
  vm_id:              z.number().int().optional().nullable(),
  ip:                 z.string().max(45).optional().nullable(),
  nombre:             z.string().min(1).max(150),
  disco:              z.string().max(50).optional().nullable(),
  ram:                z.string().max(50).optional().nullable(),
  nucleos:            z.string().max(50).optional().nullable(),
  cuentas_activas:    z.number().int().min(0).optional(),
  dominios_apuntados: z.number().int().min(0).optional(),
  cuenta:             z.string().max(200).optional().nullable(),
  notas:              z.string().optional().nullable(),
});

export class VmController {
  async getAll(_req: AuthRequest, res: Response): Promise<void> {
    ok(res, await vmService.findAll());
  }

  async getByServer(req: AuthRequest, res: Response): Promise<void> {
    ok(res, await vmService.findByServer(req.params.serverId));
  }

  async getById(req: AuthRequest, res: Response): Promise<void> {
    const vm = await vmService.findById(req.params.id);
    if (!vm) { notFound(res, 'VM no encontrada'); return; }
    ok(res, vm);
  }

  async create(req: AuthRequest, res: Response): Promise<void> {
    const parsed = vmSchema.safeParse(req.body);
    if (!parsed.success) { badRequest(res, 'Datos inválidos', parsed.error.errors.map((e) => e.message)); return; }
    const vm = await vmService.create(req.params.serverId, parsed.data);
    created(res, vm, 'VM creada');
  }

  async update(req: AuthRequest, res: Response): Promise<void> {
    const parsed = vmSchema.partial().safeParse(req.body);
    if (!parsed.success) { badRequest(res, 'Datos inválidos', parsed.error.errors.map((e) => e.message)); return; }
    const vm = await vmService.update(req.params.id, parsed.data);
    if (!vm) { notFound(res, 'VM no encontrada'); return; }
    ok(res, vm, 'VM actualizada');
  }

  async delete(req: AuthRequest, res: Response): Promise<void> {
    await vmService.delete(req.params.id);
    ok(res, null, 'VM desactivada');
  }
}

export const vmController = new VmController();
