import {CanActivateChildFn, CanActivateFn, Router} from '@angular/router';
import {inject} from "@angular/core";
import {AuthService} from "../service/auth.service";

/**
 * Checks if the user is not authenticated and if so, redirects him to /login.
 */
export const authenticatedGuard: CanActivateFn | CanActivateChildFn = () => {
  const authService: AuthService = inject(AuthService)
  const router: Router = inject(Router)

  if( !authService.isAuth() ) {
    console.warn("You cannot access this route, you need to be logged in.")

    router.navigate(['login'])

    return false
  }

  return true
};
