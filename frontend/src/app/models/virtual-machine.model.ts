export class VirtualMachine {
  id!: string;
  proxmox_server_id!: string;
  vm_id?: number;
  ip?: string;
  nombre!: string;
  disco?: string;
  ram?: string;
  nucleos?: string;
  cuentas_activas: number = 0;
  dominios_apuntados: number = 0;
  cuenta?: string;
  notas?: string;
  is_active: boolean = true;
  created_at?: string;
  updated_at?: string;
  // from JOIN
  server_nombre?: string;
  server_ip?: string;

  constructor(data?: Partial<VirtualMachine>) {
    if (data) Object.assign(this, data);
  }

  get specs(): string {
    const parts: string[] = [];
    if (this.ram)    parts.push(`RAM: ${this.ram}`);
    if (this.disco)  parts.push(`Disco: ${this.disco}`);
    if (this.nucleos) parts.push(`CPU: ${this.nucleos}`);
    return parts.join(' | ') || 'Sin especificaciones';
  }

  get hasLoad(): boolean {
    return (this.cuentas_activas ?? 0) > 0 || (this.dominios_apuntados ?? 0) > 0;
  }
}
