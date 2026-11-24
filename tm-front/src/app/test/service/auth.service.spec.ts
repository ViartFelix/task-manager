import {AuthService} from "../../service/auth.service";
import {TestBed} from "@angular/core/testing";
import {AuthTokenService} from "../../service/auth-token.service";
import {HttpTestingController, TestRequest} from "@angular/common/http/testing";
import {TestProviders} from "../test-providers";
import {SingleRawUser} from "../../core/model/user";
import {API_URL} from "../../consts";
import {LoginResponse, RegisterRequest, RegisterResponse} from "../../core/model/auth";
import {NormalAuthUser} from "../mock/model/user.mocks";
import {RegisterNormalUserRequest, RegisterNormalUserResponse} from "../mock/http/auth-requests-responses.mocks";
import {HttpErrorResponse} from "@angular/common/http";

/**
 * Mocked server response for the "loginAs" method
 * @see loginAs
 */
const authUser: SingleRawUser = NormalAuthUser

/**
 * Base URL for the API requests.
 */
const BaseApiUrl: string = `${API_URL}/auth`

describe('Auth Service', () => {
  let service: AuthService;
  let tokenService: AuthTokenService;
  let httpTesting: HttpTestingController;

  // -----

  /**
   * Fakes a call to the /login api to return a token and the given user.
   * @param user
   * @param token
   */
  function loginAs(user: SingleRawUser, token: string = 'header.payload.signature'): void {

    service
      .login({username: 'a', password: 'a'})
      .subscribe()

    const serverAnswer: LoginResponse = {
      token,
      user,
    }

    httpTesting.expectOne(`${BaseApiUrl}/login`).flush(serverAnswer)
  }

  // -----

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...TestProviders
      ],
    })

    tokenService = TestBed.inject(AuthTokenService)
    service = TestBed.inject(AuthService)
    httpTesting = TestBed.inject(HttpTestingController)
  })

  afterEach(() => {
    // Fails the test if a request was sent but never handled (flush).
    httpTesting.verify()
    jest.restoreAllMocks()
  })

  describe('properties', () => {
    describe('isAuth', () => {
      it('should return true if there is a token and there is an authenticated user', () => {
        loginAs(authUser)

        expect(service.isAuth()).toBe(true)
      });

      it('should return false if nothing happened in the service', () => {
        expect(service.isAuth()).toBe(false)
      });

      it('should return false when there is a user but the token was cleared', () => {
        loginAs(authUser)
        tokenService.removeToken()

        expect(service.isAuth()).toBe(false)
      });

      it('should return false when there is a token but no auth user', () => {
        tokenService.saveToken('header.payload.signature')
        expect(service.isAuth()).toBe(false)
      });

      it('should return false after logging out', () => {
        loginAs(authUser)
        service.logout()

        expect(service.isAuth()).toBe(false)
      });

      it('should compute in-real-time the value', () => {
        expect(service.isAuth()).toBe(false)

        loginAs(authUser)
        expect(service.isAuth()).toBe(true)

        service.logout()
        expect(service.isAuth()).toBe(false)
      });
    })

    describe('authUser', () => {
      it('should be a read-only signal', () => {
        loginAs(authUser)

        expect(service.authUser()).toEqual(authUser)

        // @ts-expect-error "set" should not appear in the signature of Signal (Read-only)
        expect(service.authUser.set).toBeUndefined()
        // @ts-expect-error "update" should not appear in the signature of Signal (Read-only)
        expect(service.authUser.update).toBeUndefined()
      });

      it('should update in real time its value', () => {
        expect(service.authUser()).toBeUndefined()

        loginAs(authUser)
        expect(service.authUser()).toEqual(authUser)

        service.logout()
        expect(service.authUser()).toBeUndefined()
      });
    })
  })

  describe('methods', () => {
    describe('logout', () => {
      it('should remove the token from the AuthToken service', () => {
        loginAs(authUser, 'header.payload.signature')
        expect(tokenService.getToken()).toBe('header.payload.signature')

        service.logout()
        expect(tokenService.getToken()).toBeUndefined()
      });

      it('should remove the authenticated user', () => {
        loginAs(authUser)

        service.logout()

        expect(service.authUser()).toBeUndefined()
      });

      it('should update the public read-only signal', () => {
        loginAs(authUser)
        expect(service.authUser()).toEqual(authUser)

        service.logout()

        expect(service.authUser()).toBeUndefined()
      })
    })

    describe('register', () => {
      let testRequest: TestRequest;
      let response: RegisterResponse | undefined;
      let error: HttpErrorResponse | undefined;

      beforeEach(() => {
        service
          .register(RegisterNormalUserRequest)
          .subscribe({
            next: value => response = value,
            error: err => error = err
          })

        testRequest = httpTesting
          .expectOne({
            url: `${BaseApiUrl}/register`,
            method: 'POST'
          })
      })

      afterEach(() => {
        response = undefined
        error = undefined
      })

      it('should not login the registered user upon registration success', () => {
        testRequest.flush(RegisterNormalUserResponse)

        expect(service.isAuth()).toBe(false)
        expect(service.authUser()).toBeUndefined()
      });

      it('should not login the registered user upon registration failure', () => {
        testRequest.flush(
          { message: 'Unknown error' },
          {
            status: 500,
            statusText: 'Internal Server Error'
          }
        )

        expect(service.isAuth()).toBe(false)
        expect(service.authUser()).toBeUndefined()
      });

      it('should pass the form data to the request', () => {
        const body: RegisterRequest = testRequest.request.body

        expect(body).toBe(RegisterNormalUserRequest)
      });

      it('should return the server data upon success', () => {
        testRequest.flush(RegisterNormalUserResponse)
        expect(response).toEqual(RegisterNormalUserResponse)
        expect(error).toBeUndefined()
      });

      it.each([
        { caseName: 'Conflict error', code: 409, message: 'Conflict' },
        { caseName: 'Not found', code: 404, message: 'Not found' },
        { caseName: 'Not auth', code: 401, message: 'Please login.' },
        { caseName: 'Server error', code: 500, message: 'Internal server error' },
      ])('should transmit the error to the subscriber when a server error occurs ($code $caseName) ', ({ code, message }) => {
        const expectedErrorBody: Record<string, string> = {
          message,
        }

        testRequest.flush(
          expectedErrorBody,
          {
            status: code,
            statusText: 'Error!'
          }
        )

        expect(response).toBeUndefined()
        expect(error).not.toBeUndefined()
        expect(error!.status).toBe(code)
        expect(error!.error.message).toBe(message)
      });

      it('should not authent', () => {

      });
    })
  })
})
