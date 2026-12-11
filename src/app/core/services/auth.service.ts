import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';

export interface Session {
  email: string;
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private sessionSubject = new BehaviorSubject<Session | null>(this.readSession());
  session$ = this.sessionSubject.asObservable();

  constructor(private http: HttpClient) {}

  login(email: string, password: string) {
    return this.http.post<Session>('/api/login', { email, password }).pipe(
      tap((session) => {
        sessionStorage.setItem('session', JSON.stringify(session));
        this.sessionSubject.next(session);
      })
    );
  }

  logout() {
    sessionStorage.removeItem('session');
    this.sessionSubject.next(null);
  }

  token() {
    return this.sessionSubject.value?.token ?? null;
  }

  isLoggedIn() {
    return this.token() !== null;
  }

  private readSession(): Session | null {
    const raw = sessionStorage.getItem('session');
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as Session;
    } catch {
      return null;
    }
  }
}
