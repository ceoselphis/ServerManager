import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
  meta?: { total?: number; page?: number; limit?: number };
}

const HTTP_OPTIONS = { withCredentials: true };

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  get<T>(path: string, params?: Record<string, any>): Observable<T> {
    let p = new HttpParams();
    if (params) Object.entries(params).forEach(([k, v]) => p = p.set(k, v));
    return this.http.get<ApiResponse<T>>(`${this.base}${path}`, { ...HTTP_OPTIONS, params: p })
      .pipe(map(r => r.data as T));
  }

  post<T>(path: string, body: any): Observable<T> {
    return this.http.post<ApiResponse<T>>(`${this.base}${path}`, body, HTTP_OPTIONS)
      .pipe(map(r => r.data as T));
  }

  put<T>(path: string, body: any): Observable<T> {
    return this.http.put<ApiResponse<T>>(`${this.base}${path}`, body, HTTP_OPTIONS)
      .pipe(map(r => r.data as T));
  }

  delete<T = void>(path: string): Observable<any> {
    return this.http.delete<ApiResponse<T>>(`${this.base}${path}`, HTTP_OPTIONS);
  }

  getRaw<T>(path: string): Observable<ApiResponse<T>> {
    return this.http.get<ApiResponse<T>>(`${this.base}${path}`, HTTP_OPTIONS);
  }
}
