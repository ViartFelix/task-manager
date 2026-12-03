import {
  HttpErrorResponse,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from "@angular/common/http";
import {catchError, throwError} from "rxjs";
import {environment} from "../../environments/environment";
import {inject} from "@angular/core";
import {AuthService} from "../service/auth.service";
import {Router} from "@angular/router";

/**
 * Handles cases when the server returns a 401 Unauthorized response.
 */
export const HttpUnauthorizedInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const baseApiUrl: string = environment.api.url
  const authService: AuthService = inject(AuthService)
  const router: Router = inject(Router)

  return next(req).pipe(
    catchError((err) => {
      if(
        err instanceof HttpErrorResponse &&
        401 === err.status &&
        req.url.startsWith(baseApiUrl) &&
        // The API can respond with 401 when the credentials are incorrect.
        `${baseApiUrl}/auth/login` !== req.url
      ) {
        console.warn("The JWT token is either expired or invalid, time to refresh it !")

        //TODO : Display a snackbar or equivalent to let the user know what happened and why he needs to log-in again.

        authService.logout()
        router.navigate(['login'])
      }

      return throwError(() => err)
    })
  )
}
