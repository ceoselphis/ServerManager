import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { ProxmoxServer } from '../../models/proxmox-server.model';
import { VirtualMachine } from '../../models/virtual-machine.model';
import { DashboardSummary } from '../../models/user.model';

@Injectable({ providedIn: 'root' })
export class ServerService {
  constructor(private api: ApiService) {}

  getAll(): Observable<ProxmoxServer[]> {
    return this.api.get<any[]>('/servers').pipe(
      map(rows => rows.map(r => new ProxmoxServer(r)))
    );
  }

  getSummary(): Observable<DashboardSummary> {
    return this.api.get<DashboardSummary>('/servers/summary');
  }

  getById(id: string): Observable<ProxmoxServer> {
    return this.api.get<any>(`/servers/${id}`).pipe(
      map(r => new ProxmoxServer(r))
    );
  }

  create(data: Partial<ProxmoxServer>): Observable<ProxmoxServer> {
    return this.api.post<any>('/servers', data).pipe(
      map(r => new ProxmoxServer(r))
    );
  }

  update(id: string, data: Partial<ProxmoxServer>): Observable<ProxmoxServer> {
    return this.api.put<any>(`/servers/${id}`, data).pipe(
      map(r => new ProxmoxServer(r))
    );
  }

  delete(id: string): Observable<any> {
    return this.api.delete(`/servers/${id}`);
  }

  getVMs(serverId: string): Observable<VirtualMachine[]> {
    return this.api.get<any[]>(`/servers/${serverId}/vms`).pipe(
      map(rows => rows.map(r => new VirtualMachine(r)))
    );
  }

  createVM(serverId: string, data: Partial<VirtualMachine>): Observable<VirtualMachine> {
    return this.api.post<any>(`/servers/${serverId}/vms`, data).pipe(
      map(r => new VirtualMachine(r))
    );
  }
}
