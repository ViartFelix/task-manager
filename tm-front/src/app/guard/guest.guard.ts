import {CanActivateChildFn, CanActivateFn, Router} from '@angular/router';
import {inject} from "@angular/core";
import {AuthService} from "../service/auth.service";

/**
 * Checks if the current user is not auth (guest). If so, redirects him to /
 */
export const guestGuard: CanActivateFn | CanActivateChildFn = () => {
  const authService: AuthService = inject(AuthService)
  const router: Router = inject(Router)

  if( authService.isAuth() ) {
    console.warn("You cannot access this route, you are already logged in.")

    router.navigate(['task'])

    return false
  }

  return true
};
