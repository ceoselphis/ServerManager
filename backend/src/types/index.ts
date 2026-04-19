import { Request } from 'express';

export interface AuthPayload {
  userId: string;
  email: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

export type UserRole = 'admin' | 'editor' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ProxmoxServer {
  id: string;
  prefijo_nas: string | null;
  nombre: string;
  ip: string;
  ubicacion: string | null;
  proveedor: string | null;
  costo: number;
  costo_ip: number;
  cantidad_ips: number;
  fecha_contrato: Date | null;
  notas: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface VirtualMachine {
  id: string;
  proxmox_server_id: string;
  vm_id: number | null;
  ip: string | null;
  nombre: string;
  disco: string | null;
  ram: string | null;
  nucleos: string | null;
  cuentas_activas: number;
  dominios_apuntados: number;
  cuenta: string | null;
  notas: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Credential {
  id: string;
  name: string;
  username: string | null;
  password_enc: string;
  url: string | null;
  category: string;
  server_id: string | null;
  notas: string | null;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
}
