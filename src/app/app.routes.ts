import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { LoginComponent } from './login/login.component';
import { TodoPageComponent } from './todos/todo-page.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'todos', component: TodoPageComponent, canActivate: [authGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'todos' },
  { path: '**', redirectTo: 'todos' },
];
