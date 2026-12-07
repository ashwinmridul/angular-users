# Angular Todo

A small standalone Angular 19 todo app that puts common interview patterns in one place: route guards, a JWT interceptor, singleton `HttpClient` services, `BehaviorSubject`, search with `switchMap`, parent–child communication, toast errors, `takeUntil` / `OnDestroy`, the `async` pipe, and `trackBy`.

There is no separate backend. An HTTP interceptor handles `/api/*` in memory so `HttpClient` still runs the real request pipeline.

## Prerequisites

- Node.js 18 or newer (this app was scaffolded with Node 23)
- npm 10 or newer

Check both with:

```bash
node -v
npm -v
```

The Angular CLI is a project dependency, so you do not need to install it globally.

## Setup

From the project root:

```bash
cd ~/Projects/angular-todo
npm install
npm start
```

`npm start` runs `ng serve`. When the compile finishes, open [http://localhost:4200](http://localhost:4200).

The dev server rebuilds when you save a file. Stop it with `Ctrl+C`.

### Other commands

| Command | What it does |
|---|---|
| `npm start` | Dev server at http://localhost:4200 |
| `npm run build` | Production build in `dist/angular-todo` |
| `npm test` | Unit tests with Karma |
| `npx ng generate component name` | Scaffold a standalone component |

## How to use the app

1. You land on `/todos`. The auth guard sends you to `/login` when there is no session.
2. Sign in with any email and any password. The form is prefilled with `ada@example.com` / `secret`.
3. Use password `fail` to get a 401. The error interceptor shows that message in a toast.
4. After a successful login, add todos, check them off, remove them, and filter the list with the search box.
5. Log out from the header. The session is cleared and `/todos` is protected again.

The session (email plus demo JWT) is stored in `sessionStorage`, so a refresh keeps you signed in. The todo list itself lives in memory inside the mock interceptor and resets when the dev server reloads the page’s JavaScript.

## What the code is demonstrating

| Pattern | Where |
|---|---|
| Routes and `canActivate` | `src/app/app.routes.ts`, `src/app/core/auth.guard.ts` |
| Singleton services using `HttpClient` | `src/app/core/auth.service.ts`, `src/app/core/todo.service.ts` (`providedIn: 'root'`) |
| `BehaviorSubject` | Auth session, toast queue, and the current search query |
| JWT attached to API calls | `src/app/core/auth.interceptor.ts` sets `Authorization: Bearer …` |
| Global HTTP errors as toasts | `src/app/core/error.interceptor.ts`, `src/app/toast/` |
| In-memory API | `src/app/core/mock-api.interceptor.ts` |
| Search with `switchMap` | `src/app/todos/todo-page.component.ts` |
| Parent–child communication | `TodoPageComponent` passes the list down and listens for toggle and remove |
| `async` pipe | Session email, toasts, and the todo list |
| `takeUntil` and `OnDestroy` | Login submit and todo page subscriptions |
| `trackBy` | `trackById` in `src/app/todos/todo-list.component.ts` |

Interceptors are registered in this order in `src/app/app.config.ts`:

1. `errorInterceptor` — outermost, so it sees failures from the others
2. `authInterceptor` — adds the bearer token
3. `mockApiInterceptor` — answers `/api` and never leaves the browser

## API the UI calls

| Method | Path | Behavior |
|---|---|---|
| `POST` | `/api/auth/login` | Body `{ email, password }`. Empty fields return 400. Password `fail` returns 401. Otherwise returns `{ email, token }`. |
| `GET` | `/api/todos?q=` | Requires the bearer token. `q` filters titles. |
| `POST` | `/api/todos` | Body `{ title }`. Requires the bearer token. |
| `PATCH` | `/api/todos/:id` | Updates `done` / `title`. Requires the bearer token. |
| `DELETE` | `/api/todos/:id` | Removes one todo. Requires the bearer token. |

The token is not signed. It is a `header.payload.demo` string so the interceptor has something real to attach. Todo calls without `Authorization: Bearer …` return 401, which surfaces as a toast.
