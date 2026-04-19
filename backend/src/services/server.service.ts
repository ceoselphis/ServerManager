import { db } from '../config/database';
import { ProxmoxServer } from '../types';

export class ServerService {
  async findAll(includeInactive = false): Promise<ProxmoxServer[]> {
    const where = includeInactive ? '' : 'WHERE is_active = TRUE';
    return db.query<ProxmoxServer>(`SELECT * FROM proxmox_servers ${where} ORDER BY nombre`);
  }

  async findById(id: string): Promise<ProxmoxServer | null> {
    return db.queryOne<ProxmoxServer>('SELECT * FROM proxmox_servers WHERE id = $1', [id]);
  }

  async create(data: Partial<ProxmoxServer>): Promise<ProxmoxServer> {
    const row = await db.queryOne<ProxmoxServer>(`
      INSERT INTO proxmox_servers
        (prefijo_nas, nombre, ip, ubicacion, proveedor, costo, costo_ip, cantidad_ips, fecha_contrato, notas)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *
    `, [
      data.prefijo_nas ?? null,
      data.nombre,
      data.ip,
      data.ubicacion ?? null,
      data.proveedor ?? null,
      data.costo ?? 0,
      data.costo_ip ?? 0,
      data.cantidad_ips ?? 0,
      data.fecha_contrato ?? null,
      data.notas ?? null,
    ]);
    return row!;
  }

  async update(id: string, data: Partial<ProxmoxServer>): Promise<ProxmoxServer | null> {
    return db.queryOne<ProxmoxServer>(`
      UPDATE proxmox_servers SET
        prefijo_nas   = COALESCE($2, prefijo_nas),
        nombre        = COALESCE($3, nombre),
        ip            = COALESCE($4, ip),
        ubicacion     = COALESCE($5, ubicacion),
        proveedor     = COALESCE($6, proveedor),
        costo         = COALESCE($7, costo),
        costo_ip      = COALESCE($8, costo_ip),
        cantidad_ips  = COALESCE($9, cantidad_ips),
        fecha_contrato = COALESCE($10, fecha_contrato),
        notas         = COALESCE($11, notas),
        is_active     = COALESCE($12, is_active)
      WHERE id = $1 RETURNING *
    `, [id,
      data.prefijo_nas, data.nombre, data.ip, data.ubicacion, data.proveedor,
      data.costo, data.costo_ip, data.cantidad_ips, data.fecha_contrato,
      data.notas, data.is_active,
    ]);
  }

  async delete(id: string): Promise<boolean> {
    await db.query('UPDATE proxmox_servers SET is_active = FALSE WHERE id = $1', [id]);
    return true;
  }

  async hardDelete(id: string): Promise<boolean> {
    await db.query('DELETE FROM proxmox_servers WHERE id = $1', [id]);
    return true;
  }

  async getSummary(): Promise<{
    total_servers: number;
    total_vms: number;
    total_costo_mensual: number;
    total_ips: number;
  }> {
    const row = await db.queryOne<any>(`
      SELECT
        COUNT(DISTINCT s.id)::int          AS total_servers,
        COUNT(v.id)::int                   AS total_vms,
        COALESCE(SUM(s.costo), 0)::numeric AS total_costo_mensual,
        COALESCE(SUM(s.cantidad_ips), 0)::int AS total_ips
      FROM proxmox_servers s
      LEFT JOIN virtual_machines v ON v.proxmox_server_id = s.id AND v.is_active = TRUE
      WHERE s.is_active = TRUE
    `);
    return row!;
  }

  async getWithVMs(id: string): Promise<any> {
    const server = await this.findById(id);
    if (!server) return null;
    const vms = await db.query(
      'SELECT * FROM virtual_machines WHERE proxmox_server_id = $1 ORDER BY vm_id',
      [id]
    );
    return { ...server, vms };
  }
}

export const serverService = new ServerService();
