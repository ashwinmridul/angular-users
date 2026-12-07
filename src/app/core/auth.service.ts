import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, map, tap } from 'rxjs';
import { AuthSession } from './models';

const TOKEN_KEY = 'todo.jwt';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly sessionSubject = new BehaviorSubject<AuthSession | null>(this.readStoredSession());
  readonly session$ = this.sessionSubject.asObservable();

  constructor(private readonly http: HttpClient) {}

  login(email: string, password: string) {
    return this.http.post<AuthSession>('/api/auth/login', { email, password }).pipe(
      tap((session) => {
        sessionStorage.setItem(TOKEN_KEY, JSON.stringify(session));
        this.sessionSubject.next(session);
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    this.sessionSubject.next(null);
  }

  token(): string | null {
    return this.sessionSubject.value?.token ?? null;
  }

  isLoggedIn(): boolean {
    return this.token() !== null;
  }

  email$() {
    return this.session$.pipe(map((session) => session?.email ?? null));
  }

  private readStoredSession(): AuthSession | null {
    const raw = sessionStorage.getItem(TOKEN_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthSession;
    } catch {
      return null;
    }
  }
}
