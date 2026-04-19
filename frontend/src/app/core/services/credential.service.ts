import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Credential } from '../../models/credential.model';

@Injectable({ providedIn: 'root' })
export class CredentialService {
  constructor(private api: ApiService) {}

  getAll(): Observable<Credential[]> {
    return this.api.get<any[]>('/credentials').pipe(
      map(rows => rows.map(r => new Credential(r)))
    );
  }

  getById(id: string): Observable<Credential> {
    return this.api.get<any>(`/credentials/${id}`).pipe(
      map(r => new Credential(r))
    );
  }

  reveal(id: string): Observable<{ password: string }> {
    return this.api.post<{ password: string }>(`/credentials/${id}/reveal`, {});
  }

  create(data: any): Observable<Credential> {
    return this.api.post<any>('/credentials', data).pipe(
      map(r => new Credential(r))
    );
  }

  update(id: string, data: any): Observable<Credential> {
    return this.api.put<any>(`/credentials/${id}`, data).pipe(
      map(r => new Credential(r))
    );
  }

  delete(id: string): Observable<any> {
    return this.api.delete(`/credentials/${id}`);
  }
}
