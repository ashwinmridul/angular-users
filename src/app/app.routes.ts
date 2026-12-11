import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/login/login.component';
import { UserAddComponent } from './features/user-add/user-add.component';
import { UserEditComponent } from './features/user-edit/user-edit.component';
import { UserListComponent } from './features/users/user-list.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'users', component: UserListComponent, canActivate: [authGuard] },
  { path: 'users/add', component: UserAddComponent, canActivate: [authGuard] },
  { path: 'users/edit/:id', component: UserEditComponent, canActivate: [authGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'users' },
  { path: '**', redirectTo: 'users' },
];
