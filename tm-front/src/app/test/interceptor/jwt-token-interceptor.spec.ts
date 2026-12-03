import {TestBed} from "@angular/core/testing";
import {HttpClient, HttpHeaders, provideHttpClient, withInterceptors} from "@angular/common/http";
import {JwtTokenInterceptor} from "../../interceptor/jwt-token-interceptor";
import {HttpTestingController, provideHttpClientTesting, TestRequest} from "@angular/common/http/testing";
import {AuthTokenService} from "../../service/auth-token.service";
import {environment} from "../../../environments/environment";
import {Observable} from "rxjs";

const apiUrl: string = environment.api.url

/**
 * @see JwtTokenInterceptor
 */
describe('JWT Token Interceptor', () => {
  let tokenService: AuthTokenService;
  let httpClient: HttpClient;
  let httpTesting: HttpTestingController;

  let testRequest: TestRequest;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        // The interceptor is registered exactly like in app.config.ts:
        // every request sent through HttpClient will go through it.
        provideHttpClient(
          withInterceptors([
            JwtTokenInterceptor
          ])
        ),
        // Must come AFTER provideHttpClient: replaces the real backend by the testing one.
        provideHttpClientTesting()
      ]
    })

    tokenService = TestBed.inject(AuthTokenService)
    httpClient = TestBed.inject(HttpClient)
    httpTesting = TestBed.inject(HttpTestingController)

    tokenService.saveToken('header.payload.signature')
  })

  afterEach(() => {
    httpTesting.verify()
  })

  describe('non-appendable cases', () => {
    it('should not add the authorization header when there is no token', () => {
      tokenService.removeToken()
      expect(tokenService.hasToken()).toBe(false)

      httpClient.get(`${apiUrl}/task/15`).subscribe()
      testRequest = httpTesting.expectOne(`${apiUrl}/task/15`)

      expect(testRequest.request.headers.has('Authorization')).toBe(false)
      testRequest.flush({})
    });

    it('should not add the authorization header when the request does not go to the API', () => {
      httpClient.get('https://example.com/task/15').subscribe()
      testRequest = httpTesting.expectOne('https://example.com/task/15')

      expect(testRequest.request.headers.has('Authorization')).toBe(false)
      testRequest.flush({})
    });

    it.each([
      { url: 'auth/login' },
      { url: 'auth/register' },
    ])('should not add the authorization header when the request goes to $url', ({ url }) => {
      httpClient.get(`${apiUrl}/${url}`).subscribe()
      testRequest = httpTesting.expectOne(`${apiUrl}/${url}`)

      expect(testRequest.request.headers.has('Authorization')).toBe(false)
      testRequest.flush({})
    });
  })

  describe('appendable header cases', () => {
    it.each([
      { method: 'GET', url: 'user/login' },
      { method: 'POST', url: 'task/register' },
      { method: 'PUT', url: 'auth/task/15' },
      { method: 'DELETE', url: 'task/999' },
      { method: 'OPTIONS', url: 'user/44?is_get_param=true&user_id=44' },
      { method: 'PATCH', url: 'task/difficulty/11_and_higher' },
    ])('should append the authorization header when a token has been set, and the url points to $method /$url', ({ method, url }) => {
      httpClient.request(method,`${apiUrl}/${url}`).subscribe()
      testRequest = httpTesting.expectOne(`${apiUrl}/${url}`)

      expect(testRequest.request.headers.get('Authorization')).toBe('Bearer header.payload.signature')
      testRequest.flush({})
    });
  })

  // State changes between two calls
  describe('Dynamic cases', () => {
    it('should check in-real-time if there is a token and apply (or not) the header accordingly', () => {
      // 1. blank session
      tokenService.removeToken()

      httpClient.get(`${apiUrl}/user/34`).subscribe()
      testRequest = httpTesting.expectOne(`${apiUrl}/user/34`)

      expect(testRequest.request.headers.has('Authorization')).toBe(false)
      testRequest.flush({})

      // 2. add a token
      tokenService.saveToken('header.payload.signature')
      httpClient.get(`${apiUrl}/task/9999/abc-123`).subscribe()
      testRequest = httpTesting.expectOne(`${apiUrl}/task/9999/abc-123`)

      expect(testRequest.request.headers.get('Authorization')).toBe('Bearer header.payload.signature')
      testRequest.flush({})

      // 3. remove the token
      tokenService.removeToken()

      httpClient.get(`${apiUrl}/time/uuid/1234`).subscribe()
      testRequest = httpTesting.expectOne(`${apiUrl}/time/uuid/1234`)

      expect(testRequest.request.headers.has('Authorization')).toBe(false)
      testRequest.flush({})
    });
  })

  describe("Http Headers", () => {
    /**
     * Sets up the request and the test.
     * @param url
     * @param body
     * @param token
     */
    function setupRequest(url: string, body: Record<string, unknown> = {}, token: string | undefined = 'header.payload.signature'): Observable<unknown> {
      tokenService.saveToken(token)

      return httpClient
        .post(
          url,
          body,
          {
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json, text/plain, */*',
              'X-Request-Id': '3f9c2a7e-8b41-4d6a-9e0f-1c5b7d2a6e84'
            }
          }
        )
    }

    it('should not remove nor edit any headers from the request', () => {
      setupRequest(`${apiUrl}/task/963`).subscribe();
      testRequest = httpTesting.expectOne(`${apiUrl}/task/963`)

      const headers: HttpHeaders = testRequest.request.headers

      expect(headers.get('Content-Type')).toBe('application/json')
      expect(headers.get('Accept')).toBe('application/json, text/plain, */*')
      expect(headers.get('X-Request-Id')).toBe('3f9c2a7e-8b41-4d6a-9e0f-1c5b7d2a6e84')

      testRequest.flush({})
    });

    it('should not add any other header than authorization', () => {
      setupRequest(`${apiUrl}/task/963`).subscribe();
      testRequest = httpTesting.expectOne(`${apiUrl}/task/963`)

      const keys: string[] = testRequest.request.headers.keys();

      expect(keys).toEqual([
        'Content-Type',
        'Accept',
        'X-Request-Id',
        'Authorization',
      ])

      testRequest.flush({})
    });

    it('should not modify the body of the request', () => {
      const expectedRequestBody: Record<string, unknown> = {
        user_id: 11,
        task_id: 18,
        details: {
          comment: 'I like Bernese mountain dogs.',
          sent_at: '2025-03-17T14:32:08Z'
        }
      }

      setupRequest(`${apiUrl}/task/963`, expectedRequestBody).subscribe();
      testRequest = httpTesting.expectOne(`${apiUrl}/task/963`)

      expect(testRequest.request.body).toEqual(expectedRequestBody)

      testRequest.flush({})
    });

    it('should not modify the body of the response', () => {
      const expectedResponseBody: Record<string, unknown> = {
        status: 'ok',
        operation_id: 99,
        step_id: '4e4e63b1-5ba8-4243-8f51-777332c66768',
        user_list: [
          1,
          18,
          99999,
          -375
        ]
      }

      let returnedBody: Record<string, unknown>;

      setupRequest(`${apiUrl}/task/963`)
        .subscribe((value) => returnedBody = value as Record<string, unknown>);

      testRequest = httpTesting.expectOne(`${apiUrl}/task/963`)
      testRequest.flush(expectedResponseBody)

      expect(returnedBody!).toEqual(expectedResponseBody)
    });
  })
})
