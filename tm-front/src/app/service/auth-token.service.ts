import {computed, Injectable, signal} from "@angular/core";
import {InvalidTokenError} from "../core/exception/InvalidTokenError";

@Injectable({
  providedIn: 'root'
})
export class AuthTokenService {
  // Only this service has direct access to the raw token
  private readonly token = signal<string | undefined>(undefined)

  public readonly hasToken = computed<boolean>(() => undefined !== this.token())

  /**
   * Saves the token in the "token" property of this class; unless the token (after being trimmed) is empty.
   * @throws InvalidTokenError
   * @see AuthTokenService.token
   */
  public saveToken(token: string): void {
    token = token.trim()

    if( token.length < 1 ) {
      throw new InvalidTokenError("The given token is not a valid token.")
    }

    this.token.set(token);
  }

  /**
   * Sets undefined as the token value.
   * @see AuthTokenService.token
   */
  public removeToken(): void {
    this.token.set(undefined)
  }

  public getToken(): string | undefined {
    return this.token()
  }
}
