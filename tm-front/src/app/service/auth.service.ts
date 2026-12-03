import {computed, inject, Injectable, Signal, signal} from "@angular/core";
import {HttpClient} from "@angular/common/http";
import {Observable, tap} from "rxjs";
import {LoginRequest, LoginResponse, RegisterRequest, RegisterResponse} from "../core/model/auth";
import {environment} from "../../environments/environment";
import {AuthTokenService} from "./auth-token.service";
import {User} from "../core/model/user";
import UserMapper from "../core/mapper/entity/user-mapper";

/**
 * Auth-related service.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenService = inject(AuthTokenService)
  private readonly url: string = `${environment.api.url}/auth`

  private readonly mapper: UserMapper = inject(UserMapper)

  /**
   * The currently authenticated user. undefined = not auth.
   * For internal-class uses only.
   */
  private readonly internalAuthUser = signal<User | undefined>(undefined)

  /**
   * Is the user authenticated ?
   */
  public readonly isAuth = computed<boolean>(() => this.tokenService.hasToken() && undefined !== this.internalAuthUser())

  /**
   * Read-only signal of the currently auth user.
   * undefined = Not auth
   */
  public readonly authUser: Signal<User | undefined> = this.internalAuthUser.asReadonly()

  /**
   * Makes a request to login the user. Upon success, the token will be stored.
   * @param request
   */
  public login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.url}/login`, request)
      .pipe(
        tap((result: LoginResponse) => {
          this.tokenService.saveToken(result.token)
          this.internalAuthUser.set(
            this.mapper.toUser(result.user)
          )
        })
      )
  }

  /**
   * Attempts to register the new user.
   * @param request
   */
  public register(request: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.url}/register`, request)
  }

  /**
   * Logs-out the user.
   */
  public logout(): void {
    this.tokenService.removeToken();
    this.internalAuthUser.set(undefined)
  }

  public restoreUserSession(user: User | undefined) {
    this.internalAuthUser.set(user)
  }
}
