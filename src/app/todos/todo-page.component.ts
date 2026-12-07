import { AsyncPipe } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, debounceTime, distinctUntilChanged, Subject, switchMap, takeUntil } from 'rxjs';
import { Todo } from '../core/models';
import { TodoService } from '../core/todo.service';
import { TodoListComponent } from './todo-list.component';

@Component({
  selector: 'app-todo-page',
  imports: [ReactiveFormsModule, AsyncPipe, TodoListComponent],
  templateUrl: './todo-page.component.html',
  styleUrl: './todo-page.component.css',
})
export class TodoPageComponent implements OnDestroy {
  private readonly destroy$ = new Subject<void>();
  private readonly query$ = new BehaviorSubject('');

  readonly search = new FormControl('', { nonNullable: true });
  readonly draft = new FormControl('', { nonNullable: true });

  readonly todos$ = this.query$.pipe(
    switchMap((term) => this.todos.search(term)),
  );

  constructor(private readonly todos: TodoService) {
    this.search.valueChanges.pipe(
      debounceTime(250),
      distinctUntilChanged(),
      takeUntil(this.destroy$),
    ).subscribe((term) => this.query$.next(term));
  }

  add(event: Event): void {
    event.preventDefault();
    const title = this.draft.value.trim();
    if (!title) {
      return;
    }
    this.todos.create(title).pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.draft.setValue('');
      this.query$.next(this.query$.value);
    });
  }

  toggle(todo: Todo): void {
    this.todos.update({ ...todo, done: !todo.done }).pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.query$.next(this.query$.value);
    });
  }

  remove(id: string): void {
    this.todos.remove(id).pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.query$.next(this.query$.value);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
