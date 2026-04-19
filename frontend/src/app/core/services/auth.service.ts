import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { User, AuthResponse } from '../../models/user.model';

const TOKEN_KEY = 'sm_access_token';
const USER_KEY = 'sm_user';
const REFRESH_KEY = 'sm_refresh_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = environment.apiUrl;
  private currentUserSubject = new BehaviorSubject<User | null>(this.loadUser());
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) { }

  get currentUser(): User | null { return this.currentUserSubject.value; }
  get token(): string | null { return localStorage.getItem(TOKEN_KEY); }
  get isLoggedIn(): boolean { return !!this.token && !!this.currentUser; }

  login(email: string, password: string): Observable<{ success: boolean; data: AuthResponse }> {
    return this.http.post<any>(
      `${this.base}/auth/login`,
      { email, password },
      { withCredentials: true }      // recibe la cookie refreshToken del backend
    ).pipe(
      tap(res => {
        console.log(res);
        if (res.success && res.data) {
          this.storeSession(res.data);
        }
      })
    );
  }

  logout(): void {
    this.http.post(`${this.base}/auth/logout`, {}, { withCredentials: true })
      .subscribe({ error: () => { } });
    this.clearSession();
    this.router.navigate(['/login']);
  }

  refreshToken(): Observable<any> {
    // El refresh token viaja como HttpOnly cookie, no como body
    return this.http.post<any>(
      `${this.base}/auth/refresh`,
      {},
      { withCredentials: true }
    ).pipe(
      tap(res => {
        if (res.success && res.data?.accessToken) {
          localStorage.setItem(TOKEN_KEY, res.data.accessToken);
        }
      })
    );
  }

  private storeSession(data: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, data.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    this.currentUserSubject.next(new User(data.user));
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(REFRESH_KEY);
    this.currentUserSubject.next(null);
  }

  private loadUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? new User(JSON.parse(raw)) : null;
  }
}
