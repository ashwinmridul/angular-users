import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Todo } from './models';

@Injectable({ providedIn: 'root' })
export class TodoService {
  constructor(private readonly http: HttpClient) {}

  search(term: string) {
    const params = new HttpParams().set('q', term);
    return this.http.get<Todo[]>('/api/todos', { params });
  }

  create(title: string) {
    return this.http.post<Todo>('/api/todos', { title });
  }

  update(todo: Todo) {
    return this.http.patch<Todo>(`/api/todos/${todo.id}`, { done: todo.done, title: todo.title });
  }

  remove(id: string) {
    return this.http.delete<Todo>(`/api/todos/${id}`);
  }
}
