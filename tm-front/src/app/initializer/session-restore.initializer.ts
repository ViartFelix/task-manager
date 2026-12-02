import {APP_INITIALIZER, EnvironmentProviders, Provider} from "@angular/core";
import {AuthTokenService} from "../service/auth-token.service";
import {UserService} from "../service/user.service";
import {AuthService} from "../service/auth.service";
import {User, WhoAmIResponse} from "../core/model/user";
import {catchError, EMPTY, Observable, tap} from "rxjs";
import UserMapper from "../core/mapper/entity/user-mapper";

/**
 * Will attempt to restore the session from the previous session.
 * @param authTokenService
 * @param userService
 * @param authService
 * @param userMapper
 */
export function initializeSessionRestore(
  authTokenService: AuthTokenService,
  userService: UserService,
  authService: AuthService,
  userMapper: UserMapper
): () => Observable<unknown> {

  authTokenService.syncLocalStorageTokenValidity()

  if( authTokenService.hasToken() ) {
    return () => userService
      .whoAmI()
      .pipe(
        tap((response: WhoAmIResponse) => {
          const user: User = userMapper.toUser(response)

          authService.restoreUserSession(user)

          console.log("Successfully restored user session from localstorage !")
        }),
        catchError((err) => {
          console.error("Error when restoring the session", err)
          console.log("Forcing a logout...")

          authService.logout()

          return EMPTY
        }),
      )
  }

  return () => EMPTY
}

/**
 * Provides a custom app initializer that restores the session of the previously authenticated user.
 */
export function provideAppSessionRestoreInitializer(): Provider | EnvironmentProviders {
  return {
    provide: APP_INITIALIZER,
    useFactory: initializeSessionRestore,
    deps: [
      AuthTokenService,
      UserService,
      AuthService,
      UserMapper
    ],
    multi: true
  }
}
