import { AsyncPipe } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, debounceTime, distinctUntilChanged, Subject, switchMap, takeUntil } from 'rxjs';
import { User, UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-user-list',
  imports: [ReactiveFormsModule, AsyncPipe, RouterLink],
  templateUrl: './user-list.component.html',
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
