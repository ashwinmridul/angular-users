import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from './toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  return next(req).pipe(
    catchError((error: unknown) => {
      const message = error instanceof HttpErrorResponse
        ? (typeof error.error === 'string' && error.error) || error.message
        : 'Something went wrong';
      toast.error(message);
      return throwError(() => error);
    })
  );
};
