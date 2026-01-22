import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const tokens = authService.getTokens();
  const isRefreshRequest = req.url.includes('/auth/refresh');

  const authReq =
    tokens?.accessToken && !req.headers.has('Authorization')
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${tokens.accessToken}`,
          },
        })
      : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (isRefreshRequest) {
        authService.logout();

        return throwError(() => error);
      }

      if (error.status !== 401 || !tokens?.refreshToken) {
        return throwError(() => error);
      }

      const refresh$ = authService.refreshTokens();

      if (!refresh$) {
        authService.logout();

        return throwError(() => error);
      }

      return refresh$.pipe(
        switchMap(() => {
          const updated = authService.getTokens();

          if (!updated?.accessToken) {
            authService.logout();

            return throwError(() => error);
          }

          return next(
            req.clone({
              setHeaders: {
                Authorization: `Bearer ${updated.accessToken}`,
              },
            }),
          );
        }),
      );
    }),
  );
};
