import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const toastInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  return next(req).pipe(
    catchError((error: unknown) => {
      let message = 'Something went wrong';
      if (error instanceof HttpErrorResponse) {
        message = typeof error.error === 'string' && error.error ? error.error : error.message;
      }
      toast.error(message);
      return throwError(() => error);
    })
  );
};
