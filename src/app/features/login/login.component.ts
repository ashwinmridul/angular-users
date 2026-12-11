import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <section class="card">
      <h1>Sign in</h1>
      <p>Any email works. Password <code>fail</code> shows an error toast.</p>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>
          Email
          <input type="email" formControlName="email" />
        </label>
        <label>
          Password
          <input type="password" formControlName="password" />
        </label>
        <button type="submit">Continue</button>
      </form>
    </section>
  `,
})
export class LoginComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  form;

  constructor(
    formBuilder: FormBuilder,
    private auth: AuthService,
    private router: Router,
  ) {
    this.form = formBuilder.nonNullable.group({
      email: ['ada@example.com', [Validators.required, Validators.email]],
      password: ['secret', Validators.required],
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.auth.login(value.email, value.password).pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.router.navigateByUrl('/users');
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
