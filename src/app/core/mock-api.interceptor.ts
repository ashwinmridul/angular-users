import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { AuthSession, Todo } from './models';

const todos: Todo[] = [
  { id: crypto.randomUUID(), title: 'Sketch the route guard', done: true },
  { id: crypto.randomUUID(), title: 'Attach the JWT in an interceptor', done: false },
];

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) {
    return next(req);
  }

  if (req.url === '/api/auth/login' && req.method === 'POST') {
    const body = req.body as { email?: string; password?: string };
    const email = body.email?.trim() ?? '';
    const password = body.password ?? '';
    if (!email || !password) {
      return throwError(() => new HttpErrorResponse({ status: 400, error: 'Email and password are required.' }));
    }
    if (password === 'fail') {
      return throwError(() => new HttpErrorResponse({ status: 401, error: 'Invalid email or password.' }));
    }
    const session: AuthSession = { email, token: createToken(email) };
    return of(new HttpResponse({ status: 200, body: session }));
  }

  if (req.url.startsWith('/api/todos')) {
    const header = req.headers.get('Authorization');
    if (!header?.startsWith('Bearer ')) {
      return throwError(() => new HttpErrorResponse({ status: 401, error: 'Sign in required.' }));
    }

    if (req.method === 'GET') {
      const term = (req.params.get('q') ?? '').trim().toLowerCase();
      const body = term ? todos.filter((todo) => todo.title.toLowerCase().includes(term)) : [...todos];
      return of(new HttpResponse({ status: 200, body }));
    }

    if (req.method === 'POST') {
      const title = ((req.body as { title?: string }).title ?? '').trim();
      if (!title) {
        return throwError(() => new HttpErrorResponse({ status: 400, error: 'A todo needs a title.' }));
      }
      const todo: Todo = { id: crypto.randomUUID(), title, done: false };
      todos.unshift(todo);
      return of(new HttpResponse({ status: 201, body: todo }));
    }

    const id = req.url.split('/').pop();
    const index = todos.findIndex((todo) => todo.id === id);
    if (index < 0) {
      return throwError(() => new HttpErrorResponse({ status: 404, error: 'Todo not found.' }));
    }

    if (req.method === 'PATCH') {
      todos[index] = { ...todos[index], ...(req.body as Partial<Todo>), id: todos[index].id };
      return of(new HttpResponse({ status: 200, body: todos[index] }));
    }

    if (req.method === 'DELETE') {
      const [removed] = todos.splice(index, 1);
      return of(new HttpResponse({ status: 200, body: removed }));
    }
  }

  return throwError(() => new HttpErrorResponse({ status: 404, error: 'Unknown API route.' }));
};

function createToken(email: string): string {
  const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ sub: email, exp: Date.now() + 60 * 60 * 1000 }));
  return `${header}.${payload}.demo`;
}
