import {AuthTokenService} from "../../service/auth-token.service";
import {TestBed} from "@angular/core/testing";
import {InvalidTokenError} from "../../core/exception/InvalidTokenError";
import {LocalStorageTokenRawEntry} from "../../core/type/local-storage";
import {cloneDate} from "../helper/date-helpers";
import {EnvAuthTokenShape} from "../../core/env/env-shape";
import {environment} from "../../../environments/environment";

const tokenConfig: EnvAuthTokenShape = environment.auth.token

/** Mocked system date */
const NOW: Date = new Date(2025, 2, 18, 14, 57, 31)
jest.useFakeTimers().setSystemTime(NOW);

const EXPIRED_TOKEN_DATE: Date = cloneDate(NOW)
EXPIRED_TOKEN_DATE.setHours(NOW.getHours() - 1)

describe('Auth Token Service', () => {
  let service: AuthTokenService;

  beforeEach(() => {
    service = TestBed.inject(AuthTokenService)
  })

  describe("properties", () => {

    describe('hasToken', () => {
      it('should be false when no token has been set', () => {
        expect(service.hasToken()).toBe(false)
      });

      it('should be false when clearing the token', () => {
        service.saveToken('header.payload.signature')
        service.removeToken()
        expect(service.hasToken()).toBe(false)
      });

      it('should be true when a valid token has been set', () => {
        service.saveToken('header.payload.signature')
        expect(service.hasToken()).toBe(true)
      });

      it('should update on-the-fly when setting different values', () => {
        service.removeToken()
        expect(service.hasToken()).toBe(false)

        service.saveToken('token')
        expect(service.hasToken()).toBe(true)

        service.saveToken('another-token')
        expect(service.hasToken()).toBe(true)

        service.removeToken()
        expect(service.hasToken()).toBe(false)

        service.saveToken('wow-token')
        expect(service.hasToken()).toBe(true)
      });
    })
  })

  describe("methods", () => {
    describe("saveToken", () => {
      it.each([
        { name: "an empty string", value: "", },
        { name: "only spaces", value: " ".repeat(100), },
      ])('should throw a InvalidJwtTokenError error when the token is $name', ({ value }) => {
        expect(() => {
          service.saveToken(value)
        }).toThrow(InvalidTokenError)
      });

      it('should trim spaces both at the start and end of the token', () => {
        service.saveToken(" ".repeat(50) + "header.payload.signature" + " ".repeat(150))
        expect(service.getToken()).toBe('header.payload.signature')
      });

      it('should override the previously saved token when calling more than once', () => {
        service.saveToken("token")
        service.saveToken("another-token")
        service.saveToken("wow-super-token")

        expect(service.getToken()).toBe('wow-super-token')
      });

      describe("localStorage", () => {
        it('should save a valid stringified json', () => {
          service.saveToken("header.payload.signature")
          const item = localStorage.getItem(tokenConfig.local_storage.key_name)

          expect(item).not.toBeNull()
          expect(JSON.parse(item!)).toBeInstanceOf(Object)
        });

        it('should save the token alongside the expiration date', () => {
          const expectedExpiresAt: Date = cloneDate(NOW)
          expectedExpiresAt.setHours(NOW.getHours() + tokenConfig.local_storage.expiration)

          service.saveToken("header.payload.signature")

          const item: string = localStorage.getItem(tokenConfig.local_storage.key_name)!
          const decoded: LocalStorageTokenRawEntry = JSON.parse(item)

          expect(decoded.token).toBe('header.payload.signature')
          expect(decoded.expiresAt).toBe(expectedExpiresAt.toISOString())
        });
      })


    })

    describe('removeToken', () => {
      it('should set to undefined the value of the token', () => {
        service.saveToken('header.payload.signature')

        service.removeToken()

        expect(service.getToken()).toBeUndefined()
      });

      it('should remove the localStorage entry', () => {
        service.saveToken('header.payload.signature')

        service.removeToken()

        expect(localStorage.getItem(tokenConfig.local_storage.key_name)).toBeNull()
      });

      it('should not throw any error when there are no tokens in the localStorage', () => {
        service.saveToken('header.payload.signature')
        localStorage.removeItem(tokenConfig.local_storage.key_name)

        service.removeToken()

        expect(localStorage.getItem(tokenConfig.local_storage.key_name)).toBeNull()
      });
    })

    describe("getToken", () => {
      // The test cases below has to be valid tokens, because of the "service.saveToken" call.
      it.each([
        { name: 'mocked token', token: 'header.payload.signature', expected: 'header.payload.signature' },
        { name: 'big token', token: 'a'.repeat(50), expected: 'a'.repeat(50) }
      ])(`should return $expected when the token is $token`, ({ expected, token }) => {
        service.saveToken(token)
        expect(service.getToken()).toBe(expected)
      })

      it('should return undefined when no token has been set already', () => {
        expect(service.getToken()).toBeUndefined()
      });

      it('should return undefined when the token has been cleared', () => {
        service.saveToken('header.payload.signature')
        service.removeToken()

        expect(service.getToken()).toBeUndefined()
      });
    })

    describe("syncLocalStorageTokenValidity", () => {
      describe("no token in the localStorage", () => {
        it('should set the token property to undefined if no tokens are present in the localStorage', () => {
          localStorage.removeItem(tokenConfig.local_storage.key_name)

          service.syncLocalStorageTokenValidity()

          expect(service.getToken()).toBeUndefined()
        });
      })

      // When JSON.parse fails, for example
      describe('error when parsing the localStorage json', () => {
        beforeEach(() => {
          localStorage.setItem(tokenConfig.local_storage.key_name, '{"token": ')
        })

        it('should set to undefined the token', () => {
          service.syncLocalStorageTokenValidity()

          expect(service.getToken()).toBeUndefined()
        });

        it('should remove the faulty localStorage entry', () => {
          service.syncLocalStorageTokenValidity()

          expect(localStorage.getItem(tokenConfig.local_storage.key_name)).toBeNull()
        });
      })

      describe("expired token", () => {
        const storedLocalStorageItem: LocalStorageTokenRawEntry = {
          token: 'header.payload.signature',
          expiresAt: EXPIRED_TOKEN_DATE.toISOString()
        }

        beforeEach(() => {
          localStorage.setItem(tokenConfig.local_storage.key_name, JSON.stringify(storedLocalStorageItem))
        })

        it('should remove the token from the service', () => {
          service.syncLocalStorageTokenValidity()

          expect(service.getToken()).toBeUndefined()
        });

        it('should remove the localStorage entry', () => {
          expect(localStorage.getItem(tokenConfig.local_storage.key_name)).toBeTruthy()

          service.syncLocalStorageTokenValidity()

          expect(localStorage.getItem(tokenConfig.local_storage.key_name)).toBeNull()
        });
      })

      describe("non-expired token and is in the localStorage", () => {
        // expires in one hour.
        const stillValidDate = cloneDate(NOW)
        stillValidDate.setHours(NOW.getHours() + 1)

        // what is stored in the localStorage before the act
        const storedLocalStorageItem: LocalStorageTokenRawEntry = {
          token: 'header.payload.signature',
          expiresAt: stillValidDate.toISOString()
        }

        beforeEach(() => {
          localStorage.setItem(tokenConfig.local_storage.key_name, JSON.stringify(storedLocalStorageItem))
        })

        it('should set the token to what is in the localStorage', () => {
          service.syncLocalStorageTokenValidity()

          expect(service.getToken()).toBe('header.payload.signature')
        });

        it('should not remove the localStorage entry', () => {
          service.syncLocalStorageTokenValidity()

          expect(localStorage.getItem(tokenConfig.local_storage.key_name)).toBeTruthy()
        });
      })
    })
  })
})
