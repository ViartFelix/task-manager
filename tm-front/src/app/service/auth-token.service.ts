import {computed, Injectable, signal} from "@angular/core";
import {InvalidTokenError} from "../core/exception/InvalidTokenError";
import {TOKEN_LOCAL_STORAGE_EXPIRATION, TOKEN_LOCAL_STORAGE_KEY_NAME} from "../consts";
import {LocalStorageTokenRawEntry} from "../core/type/local-storage";

@Injectable({
  providedIn: 'root'
})
export class AuthTokenService {

  constructor() {
    this.syncLocalStorageTokenValidity()
  }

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

    const now = new Date()
    now.setHours(now.getHours() + TOKEN_LOCAL_STORAGE_EXPIRATION)

    const localStorageObject: LocalStorageTokenRawEntry = {
      token: token,
      expiresAt: now.toISOString()
    }

    localStorage.setItem(TOKEN_LOCAL_STORAGE_KEY_NAME, JSON.stringify(localStorageObject))
    this.token.set(token);
  }

  /**
   * Sets undefined as the token value.
   * @see AuthTokenService.token
   */
  public removeToken(): void {
    localStorage.removeItem(TOKEN_LOCAL_STORAGE_KEY_NAME)
    this.token.set(undefined)
  }

  public getToken(): string | undefined {

    return this.token()
  }

  private getLocalStorageTokenItem(): LocalStorageTokenRawEntry | undefined {
    const item: string | null = localStorage.getItem(TOKEN_LOCAL_STORAGE_KEY_NAME)

    if( null === item ) {
      return undefined
    }

    return JSON.parse(item) as LocalStorageTokenRawEntry
  }

  /**
   * Updates the "token" property based on the local storage.
   * **This method should be used only in the constructor.**
   * @private
   */
  private syncLocalStorageTokenValidity() {
    const parsedItem: LocalStorageTokenRawEntry | undefined = this.getLocalStorageTokenItem()

    if( undefined === parsedItem ) {
      this.token.set(undefined)
      return;
    }

    const expiresAtTimestamp: number = Date.parse(parsedItem.expiresAt)
    const now: number = Date.now() * 1000

    // expired token
    if( expiresAtTimestamp < now ) {
      localStorage.removeItem(TOKEN_LOCAL_STORAGE_KEY_NAME)
      this.token.set(undefined)
      return;
    }

    // else the token is still valid.
    this.token.set(parsedItem.token)
  }
}
