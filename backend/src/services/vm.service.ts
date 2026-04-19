import { db } from '../config/database';
import { VirtualMachine } from '../types';

export class VmService {
  async findByServer(serverId: string): Promise<VirtualMachine[]> {
    return db.query<VirtualMachine>(
      'SELECT * FROM virtual_machines WHERE proxmox_server_id = $1 AND is_active = TRUE ORDER BY vm_id',
      [serverId]
    );
  }

  async findById(id: string): Promise<VirtualMachine | null> {
    return db.queryOne<VirtualMachine>('SELECT * FROM virtual_machines WHERE id = $1', [id]);
  }

  async findAll(): Promise<VirtualMachine[]> {
    return db.query<VirtualMachine>(`
      SELECT v.*, s.nombre AS server_nombre, s.ip AS server_ip
      FROM virtual_machines v
      JOIN proxmox_servers s ON s.id = v.proxmox_server_id
      WHERE v.is_active = TRUE ORDER BY s.nombre, v.vm_id
    `);
  }

  async create(serverId: string, data: Partial<VirtualMachine>): Promise<VirtualMachine> {
    const row = await db.queryOne<VirtualMachine>(`
      INSERT INTO virtual_machines
        (proxmox_server_id, vm_id, ip, nombre, disco, ram, nucleos,
         cuentas_activas, dominios_apuntados, cuenta, notas)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING *
    `, [
      serverId,
      data.vm_id ?? null,
      data.ip ?? null,
      data.nombre,
      data.disco ?? null,
      data.ram ?? null,
      data.nucleos ?? null,
      data.cuentas_activas ?? 0,
      data.dominios_apuntados ?? 0,
      data.cuenta ?? null,
      data.notas ?? null,
    ]);
    return row!;
  }

  async update(id: string, data: Partial<VirtualMachine>): Promise<VirtualMachine | null> {
    return db.queryOne<VirtualMachine>(`
      UPDATE virtual_machines SET
        vm_id              = COALESCE($2, vm_id),
        ip                 = COALESCE($3, ip),
        nombre             = COALESCE($4, nombre),
        disco              = COALESCE($5, disco),
        ram                = COALESCE($6, ram),
        nucleos            = COALESCE($7, nucleos),
        cuentas_activas    = COALESCE($8, cuentas_activas),
        dominios_apuntados = COALESCE($9, dominios_apuntados),
        cuenta             = COALESCE($10, cuenta),
        notas              = COALESCE($11, notas),
        is_active          = COALESCE($12, is_active)
      WHERE id = $1 RETURNING *
    `, [id,
      data.vm_id, data.ip, data.nombre, data.disco, data.ram,
      data.nucleos, data.cuentas_activas, data.dominios_apuntados,
      data.cuenta, data.notas, data.is_active,
    ]);
  }

  async delete(id: string): Promise<void> {
    await db.query('UPDATE virtual_machines SET is_active = FALSE WHERE id = $1', [id]);
  }

  async hardDelete(id: string): Promise<void> {
    await db.query('DELETE FROM virtual_machines WHERE id = $1', [id]);
  }
}

export const vmService = new VmService();
