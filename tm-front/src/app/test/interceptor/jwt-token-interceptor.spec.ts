import {TestBed} from "@angular/core/testing";
import {HttpClient, HttpHeaders, provideHttpClient, withInterceptors} from "@angular/common/http";
import {JwtTokenInterceptor} from "../../interceptor/jwt-token-interceptor";
import {HttpTestingController, provideHttpClientTesting, TestRequest} from "@angular/common/http/testing";
import {AuthTokenService} from "../../service/auth-token.service";
import {API_URL} from "../../consts";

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
    testRequest.flush({})
    httpTesting.verify()
  })

  describe('non-appendable cases', () => {
    it('should not add the authorization header when there is no token', () => {
      tokenService.removeToken()
      expect(tokenService.hasToken()).toBe(false)

      httpClient.get(`${API_URL}/task/15`).subscribe()
      testRequest = httpTesting.expectOne(`${API_URL}/task/15`)

      expect(testRequest.request.headers.has('Authorization')).toBe(false)
    });

    it('should not add the authorization header when the request does not go to the API', () => {
      httpClient.get('https://example.com/task/15').subscribe()
      testRequest = httpTesting.expectOne('https://example.com/task/15')

      expect(testRequest.request.headers.has('Authorization')).toBe(false)
    });

    it.each([
      { url: 'auth/login' },
      { url: 'auth/register' },
    ])('should not add the authorization header when the request goes to $url', ({ url }) => {
      httpClient.get(`${API_URL}/${url}`).subscribe()
      testRequest = httpTesting.expectOne(`${API_URL}/${url}`)

      expect(testRequest.request.headers.has('Authorization')).toBe(false)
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
      httpClient.request(method,`${API_URL}/${url}`).subscribe()
      testRequest = httpTesting.expectOne(`${API_URL}/${url}`)

      const headers: HttpHeaders = testRequest.request.headers

      expect(headers.has('Authorization')).toBe(true)
      expect(headers.get('Authorization')).toBe('Bearer header.payload.signature')
    });
  })
})
