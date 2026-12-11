import { AsyncPipe } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, debounceTime, distinctUntilChanged, Subject, switchMap, takeUntil } from 'rxjs';
import { User, UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-user-list',
  imports: [ReactiveFormsModule, AsyncPipe, RouterLink],
  template: `
    <section class="page">
      <div class="row">
        <h1>Users</h1>
        <a routerLink="/users/add">Add user</a>
      </div>
      <label>
        Search
        <input type="search" [formControl]="search" placeholder="Name or email" />
      </label>
      @if (users$ | async; as users) {
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (user of users; track trackById($index, user)) {
              <tr>
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td>
                  <a [routerLink]="['/users/edit', user.id]">Edit</a>
                  <button type="button" (click)="delete(user)">Delete</button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="3">No users found.</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>
  `,
})
export class UserListComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  private query$ = new BehaviorSubject('');
  search = new FormControl('', { nonNullable: true });
  users$ = this.query$.pipe(switchMap((text) => this.userService.search(text)));

  constructor(private userService: UserService) {
    this.search.valueChanges.pipe(
      debounceTime(250),
      distinctUntilChanged(),
      takeUntil(this.destroy$),
    ).subscribe((text) => this.query$.next(text));
  }

  trackById(_index: number, user: User) {
    return user.id;
  }

  delete(user: User) {
    if (!confirm('Delete ' + user.name + '?')) {
      return;
    }
    this.userService.delete(user.id).pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.query$.next(this.query$.value);
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
