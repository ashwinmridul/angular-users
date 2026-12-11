import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export interface User {
  id: string;
  name: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private http: HttpClient) {}

  search(text: string) {
    const params = new HttpParams().set('q', text);
    return this.http.get<User[]>('/api/users', { params });
  }

  getById(id: string) {
    return this.http.get<User>('/api/users/' + id);
  }

  add(name: string, email: string) {
    return this.http.post<User>('/api/users', { name, email });
  }

  update(id: string, name: string, email: string) {
    return this.http.put<User>('/api/users/' + id, { name, email });
  }

  delete(id: string) {
    return this.http.delete('/api/users/' + id);
  }
}
