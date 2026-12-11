# Users

A small Angular app for signing in and managing a list of users. It is written in a plain style: one service for auth, one for users, a route guard, and two HTTP interceptors.

There is no separate backend. `mock-api.interceptor.ts` answers `/api/*` in the browser so `HttpClient` still runs.

## Setup

You need Node.js 18 or newer and npm 10 or newer.

```bash
cd ~/Projects/angular-todo
npm install
npm start
```

Open http://localhost:4200. Stop the server with `Ctrl+C`.

| Command | What it does |
|---|---|
| `npm start` | Dev server at http://localhost:4200 |
| `npm run build` | Production build in `dist/angular-todo` |
| `npm test` | Unit tests with Karma |

## Using the app

1. `/users` sends you to `/login` when you are not signed in.
2. Any email works. The form is filled with `ada@example.com` / `secret`.
3. Password `fail` returns 401 and a toast.
4. The users page is a table of name and email. Search checks both fields.
5. Add and Edit open their own pages. Cancel goes back to the list. Delete asks on the list and removes the row there.
6. Log out in the header. The session is stored in `sessionStorage`.

The user list lives in memory and resets when the browser reloads the JavaScript.

## Folders

```text
src/app/
  core/
    guards/auth.guard.ts
    interceptors/
      auth.interceptor.ts
      toast.interceptor.ts
      mock-api.interceptor.ts
    services/
      auth.service.ts
      toast.service.ts
      user.service.ts
  features/
    login/login.component.ts
    login/login.component.html
    users/user-list.component.ts
    users/user-list.component.html
    user-add/user-add.component.ts
    user-add/user-add.component.html
    user-edit/user-edit.component.ts
    user-edit/user-edit.component.html
  app.component.ts
  app.component.html
  app.config.ts
  app.routes.ts
```

`mock-api.interceptor.ts` is the stand-in API. It is the one extra file beyond a typical screen layout, so the app can run without a server.

## What is wired up

- `canActivate` on the user routes
- Singleton services (`providedIn: 'root'`) that call `HttpClient`
- `BehaviorSubject` for the session, the toasts, and the search text
- Search uses `switchMap` into `GET /api/users?q=`
- The auth interceptor adds `Authorization: Bearer …`
- The toast interceptor shows HTTP errors
- `takeUntil` with `ngOnDestroy` on login, save, and delete
- `async` pipe for the session, the toasts, and the table
- `trackById` on the table rows
