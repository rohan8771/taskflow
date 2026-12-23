import { HttpInterceptorFn } from '@angular/common/http';
import { apiUrl } from '../api-url';

export const timeoutInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(`${apiUrl}/`)) {
    return next(request);
  }

  return next(request.clone({ timeout: request.timeout ?? 20_000 }));
};
