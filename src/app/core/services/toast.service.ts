import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private toastsSubject = new BehaviorSubject<string[]>([]);
  toasts$ = this.toastsSubject.asObservable();

  error(message: string) {
    this.toastsSubject.next([...this.toastsSubject.value, message]);
    setTimeout(() => {
      this.toastsSubject.next(this.toastsSubject.value.filter((item) => item !== message));
    }, 4000);
  }
}
