import {HttpTestingController, provideHttpClientTesting, TestRequest} from "@angular/common/http/testing";
import {TestBed} from "@angular/core/testing";
import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpRequest,
  provideHttpClient,
  withInterceptors
} from "@angular/common/http";
import {HttpUnauthorizedInterceptor} from "../../interceptor/http-unauthorized-interceptor";
import {AuthService} from "../../service/auth.service";
import {provideRouter, Router} from "@angular/router";
import {environment} from "../../../environments/environment";
import {AuthTokenService} from "../../service/auth-token.service";
import {throwError} from "rxjs";

/**
 * What the subscriber received from a request.
 */
type ReceivedValues = {
  response?: unknown,
  error?: unknown,
}

const apiUrl: string = environment.api.url

/**
 * @see HttpUnauthorizedInterceptor
 */
describe('Http Unauthorized Interceptor', () => {
  let router: Router;
  let authService: AuthService;
  let tokenService: AuthTokenService;

  let httpClient: HttpClient;
  let httpTesting: HttpTestingController;

  // -----

  /**
   * Sends a GET request to the given url and catches it before it reaches the (testing) backend.
   * The returned "received" object is filled by the subscriber once the request is flushed.
   */
  function sendGet(url: string): { testRequest: TestRequest, received: ReceivedValues } {
    const received: ReceivedValues = {}

    httpClient.get(url).subscribe({
      next: value => received.response = value,
      error: err => received.error = err,
    })

    return {
      testRequest: httpTesting.expectOne(url),
      received,
    }
  }

  // -----

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([
            HttpUnauthorizedInterceptor
          ])
        ),
        provideHttpClientTesting(),
        provideRouter([]),
      ]
    })

    httpClient = TestBed.inject(HttpClient)
    httpTesting = TestBed.inject(HttpTestingController)

    router = TestBed.inject(Router)
    authService = TestBed.inject(AuthService)
    tokenService = TestBed.inject(AuthTokenService)
  })

  afterEach(() => {
    httpTesting.verify()
    jest.restoreAllMocks()
  })

  describe('request', () => {
    it('should not edit the body of the request', () => {
      const expectedBody: Record<string, unknown> = {
        user_id: 171896,
        task_id: 818,
        comment: 'I love my cute Samoyed'
      }

      httpClient.put(`${apiUrl}/user/815`, expectedBody).subscribe()

      const testRequest: TestRequest = httpTesting.expectOne({
        method: 'PUT',
        url: `${apiUrl}/user/815`
      })

      expect(testRequest.request.body).toEqual(expectedBody)

      testRequest.flush({})
    });

    it('should not edit the headers of the request', () => {
      httpClient.patch(`${apiUrl}/user/me`, {}, {
        headers: {
          'Cache-Control': 'no-cache',
          'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
          'X-Client-Version': '1.4.2',
        }
      }).subscribe()

      const testRequest: TestRequest = httpTesting.expectOne(`${apiUrl}/user/me`)

      const expectedKeys: string[] = [
        'Cache-Control',
        'Accept-Language',
        'X-Client-Version'
      ]

      const headers: HttpHeaders = testRequest.request.headers

      expect(headers.keys()).toEqual(expectedKeys)

      expect(headers.get('Cache-Control')).toEqual('no-cache')
      expect(headers.get('Accept-Language')).toEqual('fr-FR,fr;q=0.9,en;q=0.8')
      expect(headers.get('X-Client-Version')).toEqual('1.4.2')

      testRequest.flush({})
    });
  })

  describe('response', () => {
    let logoutSpy: jest.SpyInstance;
    let navigateSpy: jest.SpyInstance;

    beforeEach(() => {
      // login by default
      tokenService.saveToken('header.payload.signature')

      logoutSpy = jest.spyOn(authService, 'logout')
      navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true)

      // Silences the interceptor's warning in the test output.
      jest.spyOn(console, 'warn').mockImplementation(() => {})
    })

    describe('when the API responds with a 401', () => {
      it('should log out the user', () => {
        const {testRequest} = sendGet(`${apiUrl}/task/15`)

        testRequest.flush({message: 'Unauthorized'}, {status: 401, statusText: 'Unauthorized'})

        expect(logoutSpy).toHaveBeenCalledTimes(1)
        expect(tokenService.hasToken()).toBe(false)
        expect(authService.authUser()).toBeUndefined()
      });

      it('should redirect to the login page', () => {
        const {testRequest} = sendGet(`${apiUrl}/task/15`)

        testRequest.flush({message: 'Unauthorized'}, {status: 401, statusText: 'Unauthorized'})

        expect(navigateSpy).toHaveBeenCalledTimes(1)
        expect(navigateSpy).toHaveBeenCalledWith(['login'])
      });

      it('should still forward the error to the subscriber', () => {
        const {testRequest, received} = sendGet(`${apiUrl}/task/15`)

        testRequest.flush({message: 'Unauthorized'}, {status: 401, statusText: 'Unauthorized'})

        expect(received.response).toBeUndefined()
        expect(received.error).toBeInstanceOf(HttpErrorResponse)
        expect((received.error as HttpErrorResponse).status).toBe(401)
        expect((received.error as HttpErrorResponse).error).toEqual({message: 'Unauthorized'})
      });
    })

    describe('when nothing should happen', () => {
      /**
       * Checks that the user is still "logged in" and that no redirection happened.
       */
      function expectNothingHappened(): void {
        expect(logoutSpy).not.toHaveBeenCalled()
        expect(navigateSpy).not.toHaveBeenCalled()
        expect(tokenService.hasToken()).toBe(true)
      }

      it('should not do anything when the request is successful, and forward the response untouched', () => {
        const expectedResponse: Record<string, unknown> = {id: 15, title: 'Walk the dog'}
        const {testRequest, received} = sendGet(`${apiUrl}/task/15`)

        testRequest.flush(expectedResponse)

        expectNothingHappened()
        expect(received.response).toEqual(expectedResponse)
        expect(received.error).toBeUndefined()
      });

      it.each([
        {code: 400, message: 'Bad Request'},
        {code: 403, message: 'Forbidden'},
        {code: 404, message: 'Not Found'},
        {code: 409, message: 'Conflict'},
        {code: 500, message: 'Internal Server Error'},
      ])('should not do anything on a $code error, and forward the error', ({code, message}) => {
        const {testRequest, received} = sendGet(`${apiUrl}/task/15`)

        testRequest.flush({message}, {status: code, statusText: message})

        expectNothingHappened()
        expect(received.error).toBeInstanceOf(HttpErrorResponse)
        expect((received.error as HttpErrorResponse).status).toBe(code)
      });

      it('should not do anything on a network error (status 0), and forward the error', () => {
        const {testRequest, received} = sendGet(`${apiUrl}/task/15`)

        // Simulates a request that never reached the server (server down, CORS, no connection...).
        testRequest.error(new ProgressEvent('error'))

        expectNothingHappened()
        expect(received.error).toBeInstanceOf(HttpErrorResponse)
        expect((received.error as HttpErrorResponse).status).toBe(0)
      });

      it('should not do anything when the 401 comes from the login request (wrong credentials)', () => {
        const {testRequest, received} = sendGet(`${apiUrl}/auth/login`)

        testRequest.flush({message: 'Bad credentials'}, {status: 401, statusText: 'Unauthorized'})

        expectNothingHappened()
        expect((received.error as HttpErrorResponse).status).toBe(401)
      });

      it('should not do anything when the 401 comes from another server than the API', () => {
        const {testRequest, received} = sendGet('https://example.com/task/15')

        testRequest.flush({message: 'Unauthorized'}, {status: 401, statusText: 'Unauthorized'})

        expectNothingHappened()
        expect((received.error as HttpErrorResponse).status).toBe(401)
      });

      it('should not do anything when the error is not an HttpErrorResponse, and forward it', () => {
        // HttpClient always produces HttpErrorResponse: to test another kind of error,
        // the interceptor is called directly, with a fake "next" that throws.
        const error: Error = new Error('Something unexpected happened')
        const request: HttpRequest<unknown> = new HttpRequest('GET', `${apiUrl}/task/15`)
        let receivedError: unknown = undefined

        // inject() inside the interceptor requires an injection context.
        TestBed
          .runInInjectionContext(() => HttpUnauthorizedInterceptor(request, () => throwError(() => error)))
          .subscribe({
            error: err => receivedError = err
          })

        expectNothingHappened()
        expect(receivedError).toBe(error)
      });
    })
  })
})
