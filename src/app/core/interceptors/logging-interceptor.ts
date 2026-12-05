import { HttpInterceptorFn } from '@angular/common/http';

// HTTP interceptor: runs for EVERY request sent with HttpClient (registered in app.config.ts)
export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  console.log(`[HTTP] ${req.method} ${req.urlWithParams}`);
  return next(req);
};
