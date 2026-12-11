import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { ToastService } from './core/services/toast.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, AsyncPipe],
  template: `
    <header>
      <a routerLink="/users">Users</a>
      @if (auth.session$ | async; as session) {
        <span>{{ session.email }}</span>
        <button type="button" (click)="logout()">Log out</button>
      }
    </header>
    <main>
      <router-outlet />
    </main>
    <div class="toasts">
      @for (message of toast.toasts$ | async; track message) {
        <p>{{ message }}</p>
      }
    </div>
  `,
})
export class AppComponent {
  auth = inject(AuthService);
  toast = inject(ToastService);
  private router = inject(Router);

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
