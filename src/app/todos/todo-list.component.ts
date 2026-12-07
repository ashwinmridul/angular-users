import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Todo } from '../core/models';

@Component({
  selector: 'app-todo-list',
  templateUrl: './todo-list.component.html',
  styleUrl: './todo-list.component.css',
})
export class TodoListComponent {
  @Input({ required: true }) todos: Todo[] = [];
  @Output() readonly toggled = new EventEmitter<Todo>();
  @Output() readonly removed = new EventEmitter<string>();

  trackById(_index: number, todo: Todo): string {
    return todo.id;
  }
}
