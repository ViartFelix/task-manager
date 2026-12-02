import {ApplicationConfig} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import {provideHttpClient, withInterceptors} from "@angular/common/http";
import {JwtTokenInterceptor} from "./interceptor/jwt-token-interceptor";
import {HttpUnauthorizedInterceptor} from "./interceptor/http-unauthorized-interceptor";
import {provideAppSessionInitializer} from "./initializer/app.initializer";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([
        JwtTokenInterceptor,
        HttpUnauthorizedInterceptor
      ])
    ),
    provideAppSessionInitializer()
  ]
};
