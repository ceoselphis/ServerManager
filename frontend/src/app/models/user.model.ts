export type UserRole = 'admin' | 'editor' | 'viewer';

export class User {
  id!: string;
  name!: string;
  email!: string;
  role!: UserRole;

  constructor(data?: Partial<User>) {
    if (data) Object.assign(this, data);
  }

  get isAdmin(): boolean { return this.role === 'admin'; }
  get canEdit(): boolean { return this.role === 'admin' || this.role === 'editor'; }
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface DashboardSummary {
  total_servers: number;
  total_vms: number;
  total_costo_mensual: number;
  total_ips: number;
}
