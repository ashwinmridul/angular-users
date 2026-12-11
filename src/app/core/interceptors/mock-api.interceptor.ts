import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { User } from '../services/user.service';

const users: User[] = [
  { id: '1', name: 'Ada Lovelace', email: 'ada@example.com' },
  { id: '2', name: 'Alan Turing', email: 'alan@example.com' },
  { id: '3', name: 'Grace Hopper', email: 'grace@example.com' },
];

let nextId = 4;

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) {
    return next(req);
  }

  if (req.url === '/api/login' && req.method === 'POST') {
    const body = req.body as { email?: string; password?: string };
    const email = (body.email || '').trim();
    const password = body.password || '';
    if (!email || !password) {
      return fail(400, 'Email and password are required.');
    }
    if (password === 'fail') {
      return fail(401, 'Invalid email or password.');
    }
    const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ sub: email }));
    return ok({ email, token: header + '.' + payload + '.demo' });
  }

  if (req.url.startsWith('/api/users')) {
    if (!req.headers.get('Authorization')) {
      return fail(401, 'Sign in required.');
    }

    if (req.method === 'GET' && req.url === '/api/users') {
      const text = (req.params.get('q') || '').trim().toLowerCase();
      const list = users.filter((user) => {
        return user.name.toLowerCase().includes(text) || user.email.toLowerCase().includes(text);
      });
      return ok(list);
    }

    if (req.method === 'POST' && req.url === '/api/users') {
      const body = req.body as { name?: string; email?: string };
      const name = (body.name || '').trim();
      const email = (body.email || '').trim();
      if (!name || !email) {
        return fail(400, 'Name and email are required.');
      }
      const user = { id: String(nextId++), name, email };
      users.unshift(user);
      return ok(user);
    }

    const id = req.url.split('/').pop();
    const index = users.findIndex((user) => user.id === id);
    if (index < 0) {
      return fail(404, 'User not found.');
    }

    if (req.method === 'GET') {
      return ok(users[index]);
    }

    if (req.method === 'PUT') {
      const body = req.body as { name?: string; email?: string };
      const name = (body.name || '').trim();
      const email = (body.email || '').trim();
      if (!name || !email) {
        return fail(400, 'Name and email are required.');
      }
      users[index] = { id: users[index].id, name, email };
      return ok(users[index]);
    }

    if (req.method === 'DELETE') {
      users.splice(index, 1);
      return ok({ ok: true });
    }
  }

  return fail(404, 'Unknown API route.');
};

function ok(body: unknown) {
  return of(new HttpResponse({ status: 200, body })).pipe(delay(200));
}

function fail(status: number, error: string) {
  return throwError(() => new HttpErrorResponse({ status, error })).pipe(delay(200));
}
