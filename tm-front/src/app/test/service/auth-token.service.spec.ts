import {AuthTokenService} from "../../service/auth-token.service";
import {TestBed} from "@angular/core/testing";
import {InvalidTokenError} from "../../core/exception/InvalidTokenError";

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
    })

    describe('removeToken', () => {
      it('should set to undefined the value of the token', () => {
        service.saveToken('header.payload.signature')

        service.removeToken()

        expect(service.getToken()).toBeUndefined()
      });
    })

    describe("getToken", () => {
      // The test cases bellow has to be valid tokens, because of the "service.saveToken" call.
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
  })
})
