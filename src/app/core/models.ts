export interface Todo {
  id: string;
  title: string;
  done: boolean;
}

export interface AuthSession {
  email: string;
  token: string;
}
