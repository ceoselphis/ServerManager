export class ProxmoxServer {
  id!: string;
  prefijo_nas?: string;
  nombre!: string;
  ip!: string;
  ubicacion?: string;
  proveedor?: string;
  costo: number = 0;
  costo_ip: number = 0;
  cantidad_ips: number = 0;
  fecha_contrato?: string;
  notas?: string;
  is_active: boolean = true;
  created_at?: string;
  updated_at?: string;
  // populated from JOIN
  vms?: VmSummary[];

  constructor(data?: Partial<ProxmoxServer>) {
    if (data) Object.assign(this, data);
  }

  get costoTotal(): number {
    return (this.costo || 0) + (this.costo_ip || 0) * (this.cantidad_ips || 0);
  }

  get vmCount(): number {
    return this.vms?.length ?? 0;
  }

  get statusBadge(): 'success' | 'warning' | 'danger' {
    if (!this.is_active) return 'danger';
    return 'success';
  }
}

export interface VmSummary {
  id: string;
  vm_id: number;
  nombre: string;
  ip: string;
  is_active: boolean;
}
