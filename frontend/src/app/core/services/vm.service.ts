import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { VirtualMachine } from '../../models/virtual-machine.model';

@Injectable({ providedIn: 'root' })
export class VmService {
  constructor(private api: ApiService) {}

  getAll(): Observable<VirtualMachine[]> {
    return this.api.get<any[]>('/vms').pipe(
      map(rows => rows.map(r => new VirtualMachine(r)))
    );
  }

  getByServerId(serverId: string): Observable<VirtualMachine[]> {
    return this.api.get<any[]>(`/servers/${serverId}/vms`).pipe(
      map(rows => rows.map(r => new VirtualMachine(r)))
    );
  }

  getById(id: string): Observable<VirtualMachine> {
    return this.api.get<any>(`/vms/${id}`).pipe(
      map(r => new VirtualMachine(r))
    );
  }

  create(serverId: string, data: Partial<VirtualMachine>): Observable<VirtualMachine> {
    return this.api.post<any>(`/servers/${serverId}/vms`, data).pipe(
      map(r => new VirtualMachine(r))
    );
  }

  update(id: string, data: Partial<VirtualMachine>): Observable<VirtualMachine> {
    return this.api.put<any>(`/vms/${id}`, data).pipe(
      map(r => new VirtualMachine(r))
    );
  }

  delete(id: string): Observable<any> {
    return this.api.delete(`/vms/${id}`);
  }
}

