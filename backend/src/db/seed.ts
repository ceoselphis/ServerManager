import bcrypt from 'bcryptjs';
import { db } from '../config/database';

async function seed() {
  console.log('[Seed] Starting seed...');

  // ── Admin user ──────────────────────────────────────────────
  const hash = await bcrypt.hash('Admin2026!', 12);
  await db.query(`
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (email) DO NOTHING
  `, ['Administrador', 'admin@fibextelecom.lat', hash, 'admin']);
  console.log('[Seed] User admin created.');

  // ── Proxmox Servers (from ServidoresFibex.xls) ───────────────
  const servers: Array<{
    prefijo: string; nombre: string; ip: string; ubicacion: string;
    proveedor: string; costo: number; costoIp: number; cantIps: number;
    fecha: string | null; notas: string;
  }> = [
    {
      prefijo: 'balanceador',
      nombre: 'balanceador.fibextelecom.lat',
      ip: '51.222.249.145',
      ubicacion: 'Canada',
      proveedor: 'OVH',
      costo: 105.00,
      costoIp: 0,
      cantIps: 1,
      fecha: '2024-10-19',
      notas: 'Balanceador principal',
    },
    {
      prefijo: 'dedicado2',
      nombre: 'dedicado2.fibextelecom.info',
      ip: '162.19.240.25',
      ubicacion: 'Alemania',
      proveedor: 'OVH',
      costo: 186.19,
      costoIp: 0,
      cantIps: 3,
      fecha: '2024-06-06',
      notas: 'Dedicado Alemania',
    },
    {
      prefijo: 'cloud',
      nombre: 'cloud.fibex.do',
      ip: '15.235.10.140',
      ubicacion: 'Canada',
      proveedor: 'OVH',
      costo: 120.00,
      costoIp: 3.00,
      cantIps: 5,
      fecha: null,
      notas: '',
    },
    {
      prefijo: 'dbmaster',
      nombre: 'dbmaster.fibextelecom.net',
      ip: '148.113.165.82',
      ubicacion: 'Canada',
      proveedor: 'OVH',
      costo: 105.00,
      costoIp: 2.00,
      cantIps: 4,
      fecha: null,
      notas: 'DB Master principal',
    },
    {
      prefijo: 'ozmap',
      nombre: 'ozmap.fibextelecom.net',
      ip: '148.113.162.189',
      ubicacion: 'Canada',
      proveedor: 'OVH',
      costo: 105.00,
      costoIp: 2.00,
      cantIps: 4,
      fecha: null,
      notas: 'OZMap server',
    },
    {
      prefijo: 'thomas',
      nombre: 'dedicado.thomas-talk.me',
      ip: '15.235.80.126',
      ubicacion: 'Canada',
      proveedor: 'OVH',
      costo: 120.00,
      costoIp: 2.00,
      cantIps: 5,
      fecha: null,
      notas: 'Thomas Talk dedicado',
    },
    {
      prefijo: 'fibexplay',
      nombre: 'Fibexplay',
      ip: '51.79.81.24',
      ubicacion: 'Canada',
      proveedor: 'OVH',
      costo: 140.00,
      costoIp: 3.00,
      cantIps: 6,
      fecha: null,
      notas: 'Fibex Play streaming',
    },
    {
      prefijo: 'ns5011607',
      nombre: 'ns5011607.ip-15-235-50.net',
      ip: '15.235.50.183',
      ubicacion: 'Canada',
      proveedor: 'OVH',
      costo: 105.00,
      costoIp: 2.00,
      cantIps: 4,
      fecha: null,
      notas: '',
    },
    {
      prefijo: 'internacional',
      nombre: 'internacional.net',
      ip: '148.113.199.202',
      ubicacion: 'Canada',
      proveedor: 'OVH',
      costo: 120.00,
      costoIp: 2.00,
      cantIps: 5,
      fecha: null,
      notas: 'Internacional',
    },
    {
      prefijo: 'pve-it-ovh',
      nombre: 'Pve-it-ovh-01',
      ip: '51.79.17.76',
      ubicacion: 'Canada',
      proveedor: 'OVH',
      costo: 108.98,
      costoIp: 2.00,
      cantIps: 4,
      fecha: null,
      notas: 'PVE IT OVH',
    },
  ];

  const serverIds: Record<string, string> = {};

  for (const s of servers) {
    const existing = await db.queryOne<{ id: string }>(
      'SELECT id FROM proxmox_servers WHERE ip = $1', [s.ip]
    );
    if (existing) {
      serverIds[s.prefijo] = existing.id;
      continue;
    }
    const row = await db.queryOne<{ id: string }>(`
      INSERT INTO proxmox_servers
        (prefijo_nas, nombre, ip, ubicacion, proveedor, costo, costo_ip, cantidad_ips, fecha_contrato, notas)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING id
    `, [s.prefijo, s.nombre, s.ip, s.ubicacion, s.proveedor, s.costo, s.costoIp, s.cantIps, s.fecha, s.notas]);
    if (row) serverIds[s.prefijo] = row.id;
  }
  console.log(`[Seed] ${Object.keys(serverIds).length} servers created/found.`);

  // ── Virtual Machines (muestra representativa del Excel) ──────
  const vms: Array<{
    serverKey: string; vmId: number; ip: string; nombre: string;
    disco: string; ram: string; nucleos: string;
    cuentas: number; dominios: number; cuenta: string;
  }> = [
    { serverKey: 'balanceador', vmId: 100, ip: '51.222.249.146', nombre: 'lb-nginx-01',      disco: '50 GB',   ram: '4 GB',  nucleos: '2 vCPU', cuentas: 0,  dominios: 0,  cuenta: 'Fibex' },
    { serverKey: 'balanceador', vmId: 101, ip: '51.222.249.147', nombre: 'lb-haproxy-02',     disco: '50 GB',   ram: '4 GB',  nucleos: '2 vCPU', cuentas: 0,  dominios: 0,  cuenta: 'Fibex' },
    { serverKey: 'dedicado2',   vmId: 200, ip: '162.19.240.26',  nombre: 'vm-mail-01',        disco: '100 GB',  ram: '8 GB',  nucleos: '4 vCPU', cuentas: 50, dominios: 10, cuenta: 'Correo' },
    { serverKey: 'dedicado2',   vmId: 201, ip: '162.19.240.27',  nombre: 'vm-webapps-01',     disco: '200 GB',  ram: '16 GB', nucleos: '8 vCPU', cuentas: 120,dominios: 25, cuenta: 'Fibex Web' },
    { serverKey: 'dedicado2',   vmId: 202, ip: '162.19.240.28',  nombre: 'vm-backup-01',      disco: '1 Tera',  ram: '4 GB',  nucleos: '2 vCPU', cuentas: 0,  dominios: 0,  cuenta: 'Backup' },
    { serverKey: 'cloud',       vmId: 300, ip: '15.235.10.141',  nombre: 'vm-api-gateway',    disco: '80 GB',   ram: '8 GB',  nucleos: '4 vCPU', cuentas: 0,  dominios: 5,  cuenta: 'API GW' },
    { serverKey: 'cloud',       vmId: 301, ip: '15.235.10.142',  nombre: 'vm-monitoring',     disco: '100 GB',  ram: '8 GB',  nucleos: '4 vCPU', cuentas: 0,  dominios: 2,  cuenta: 'Monitoreo' },
    { serverKey: 'dbmaster',    vmId: 400, ip: '148.113.165.83', nombre: 'vm-postgres-master', disco: '500 GB',  ram: '32 GB', nucleos: '8 vCPU', cuentas: 0,  dominios: 0,  cuenta: 'DB Master' },
    { serverKey: 'dbmaster',    vmId: 401, ip: '148.113.165.84', nombre: 'vm-redis-01',       disco: '50 GB',   ram: '8 GB',  nucleos: '4 vCPU', cuentas: 0,  dominios: 0,  cuenta: 'Cache' },
    { serverKey: 'ozmap',       vmId: 500, ip: '148.113.162.190',nombre: 'vm-ozmap-app',      disco: '200 GB',  ram: '16 GB', nucleos: '6 vCPU', cuentas: 350,dominios: 0,  cuenta: 'OZMap' },
    { serverKey: 'thomas',      vmId: 600, ip: '15.235.80.127',  nombre: 'vm-thomas-api',     disco: '100 GB',  ram: '8 GB',  nucleos: '4 vCPU', cuentas: 200,dominios: 8,  cuenta: 'Thomas Talk' },
    { serverKey: 'thomas',      vmId: 601, ip: '15.235.80.128',  nombre: 'vm-thomas-db',      disco: '500 GB',  ram: '16 GB', nucleos: '4 vCPU', cuentas: 0,  dominios: 0,  cuenta: 'Thomas DB' },
    { serverKey: 'fibexplay',   vmId: 700, ip: '51.79.81.25',    nombre: 'vm-iptv-main',      disco: '2 Tera',  ram: '32 GB', nucleos: '8 vCPU', cuentas: 800,dominios: 3,  cuenta: 'IPTV' },
    { serverKey: 'fibexplay',   vmId: 701, ip: '51.79.81.26',    nombre: 'vm-streaming-02',   disco: '1 Tera',  ram: '16 GB', nucleos: '6 vCPU', cuentas: 400,dominios: 2,  cuenta: 'Streaming' },
    { serverKey: 'ns5011607',   vmId: 800, ip: '15.235.50.184',  nombre: 'vm-ns-primary',     disco: '50 GB',   ram: '4 GB',  nucleos: '2 vCPU', cuentas: 0,  dominios: 50, cuenta: 'DNS' },
    { serverKey: 'internacional',vmId:900, ip: '148.113.199.203',nombre: 'vm-intl-proxy',     disco: '100 GB',  ram: '8 GB',  nucleos: '4 vCPU', cuentas: 0,  dominios: 0,  cuenta: 'Internacional' },
    { serverKey: 'pve-it-ovh',  vmId: 1000,ip: '51.79.17.77',   nombre: 'vm-devops-01',      disco: '200 GB',  ram: '16 GB', nucleos: '6 vCPU', cuentas: 0,  dominios: 0,  cuenta: 'DevOps' },
  ];

  let vmCount = 0;
  for (const v of vms) {
    const sid = serverIds[v.serverKey];
    if (!sid) continue;
    const existing = await db.queryOne(
      'SELECT id FROM virtual_machines WHERE proxmox_server_id = $1 AND vm_id = $2',
      [sid, v.vmId]
    );
    if (existing) continue;
    await db.query(`
      INSERT INTO virtual_machines
        (proxmox_server_id, vm_id, ip, nombre, disco, ram, nucleos, cuentas_activas, dominios_apuntados, cuenta)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    `, [sid, v.vmId, v.ip, v.nombre, v.disco, v.ram, v.nucleos, v.cuentas, v.dominios, v.cuenta]);
    vmCount++;
  }
  console.log(`[Seed] ${vmCount} VMs created.`);
  console.log('[Seed] Done.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
