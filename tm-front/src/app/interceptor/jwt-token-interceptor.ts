import {HttpHandlerFn, HttpInterceptorFn, HttpRequest} from "@angular/common/http";
import {AuthTokenService} from "../service/auth-token.service";
import {inject} from "@angular/core";
import {API_URL} from "../consts";

/**
 * Handles putting the JWT token inside the Authorization header.
 * Will NOT put the token if at least one condition is true:
 * - no token is stored
 * - the request is not directed at the API
 * - the request wants to log in (`/auth/login`)
 * - the request wants to register (`/auth/register`)
 * @param req
 * @param next
 */
export const JwtTokenInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const tokenService: AuthTokenService = inject(AuthTokenService)

  if(
    !tokenService.hasToken() ||
    !req.url.startsWith(API_URL) ||
    `${API_URL}/auth/login` === req.url ||
    `${API_URL}/auth/register` === req.url
  ) {
    return next(req)
  }

  const clone = req.clone({
    setHeaders: {
      Authorization: `Bearer ${tokenService.getToken()}`
    }
  })

  return next(clone)
}
