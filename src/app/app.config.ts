import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { loggingInterceptor } from './core/interceptors/logging-interceptor';

// French locale so the date pipe prints "12 déc. 2026"
registerLocaleData(localeFr);

// Application-wide providers (root injector)
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withComponentInputBinding(): route params like :id arrive as component input()s
    provideRouter(routes, withComponentInputBinding()),
    // HttpClient + our interceptor
    provideHttpClient(withInterceptors([loggingInterceptor])),
    { provide: LOCALE_ID, useValue: 'fr' },
  ],
};
