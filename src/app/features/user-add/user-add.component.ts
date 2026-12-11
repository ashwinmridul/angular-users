import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-user-add',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="card">
      <h1>Add user</h1>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>
          Name
          <input type="text" formControlName="name" />
        </label>
        <label>
          Email
          <input type="email" formControlName="email" />
        </label>
        <div class="row">
          <button type="submit">Save</button>
          <a routerLink="/users">Cancel</a>
        </div>
      </form>
    </section>
  `,
})
export class UserAddComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  form;

  constructor(
    formBuilder: FormBuilder,
    private userService: UserService,
    private router: Router,
  ) {
    this.form = formBuilder.nonNullable.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.userService.add(value.name, value.email).pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.router.navigateByUrl('/users');
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
