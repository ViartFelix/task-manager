import {ApplicationConfig} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import {provideHttpClient, withInterceptors} from "@angular/common/http";
import {JwtTokenInterceptor} from "./interceptor/jwt-token-interceptor";
import {HttpUnauthorizedInterceptor} from "./interceptor/http-unauthorized-interceptor";
import {provideAppSessionRestoreInitializer} from "./initializer/session-restore.initializer";
import {ApiRelativePathInterceptor} from "./interceptor/api-relative-path-interceptor";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([
        ApiRelativePathInterceptor,
        JwtTokenInterceptor,
        HttpUnauthorizedInterceptor
      ])
    ),
    provideAppSessionRestoreInitializer()
  ]
};
