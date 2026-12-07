import {environment} from "../../../environments/environment";
import {HttpClient, HttpErrorResponse, HttpHeaders, provideHttpClient, withInterceptors} from "@angular/common/http";
import {HttpTestingController, provideHttpClientTesting, TestRequest} from "@angular/common/http/testing";
import {TestBed} from "@angular/core/testing";
import {ApiRelativePathInterceptor} from "../../interceptor/api-relative-path-interceptor";
import {provideRouter} from "@angular/router";
import {HTTP_ERRORS_TEST_CASES} from "../mock/http/http-responses.mock";

const apiUrl: string = environment.api.url

describe("Api Relative Path interceptor", () => {
  let httpClient: HttpClient;
  let httpTesting: HttpTestingController;
  let testRequest: TestRequest;

  let response: unknown | undefined = undefined
  let error: unknown | undefined = undefined

  // ---

  function sendGetRequest(url: string): void {
    httpClient.get(url).subscribe({
      next: value => response = value,
      error: err => error = err
    })
  }

  // ---

  beforeEach(() => {
    response = undefined
    error = undefined

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([
            ApiRelativePathInterceptor
          ])
        ),
        provideHttpClientTesting(),
        provideRouter([]),
      ]
    })

    httpClient = TestBed.inject(HttpClient)
    httpTesting = TestBed.inject(HttpTestingController)
  })

  afterEach(() => {
    httpTesting.verify()
    jest.restoreAllMocks()
  })

  // ---

  describe("request", () => {
    it('should not edit the body of the request', () => {
      const expectedBody: Record<string, unknown> = {
        user_id: 5182,
        task_id: 3,
        comment: 'I love my cute Bernese Mountain Dog!'
      }

      httpClient.put(`${apiUrl}/task/999`, expectedBody).subscribe()

      testRequest = httpTesting.expectOne({
        method: 'PUT',
        url: `${apiUrl}/task/999`
      })

      expect(testRequest.request.body).toEqual(expectedBody)

      testRequest.flush({})
    });

    it('should not edit the headers of the request', () => {
      httpClient.patch(`${apiUrl}/user/me`, {}, {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
          'X-Request-Id': '8083a69d-04d6-4dcd-854e-33400a76e23d',
        }
      }).subscribe()

      const testRequest: TestRequest = httpTesting.expectOne(`${apiUrl}/user/me`)

      const expectedKeys: string[] = [
        'Content-Type',
        'Cache-Control',
        'X-Request-Id',
      ]

      const headers: HttpHeaders = testRequest.request.headers

      expect(headers.keys()).toEqual(expectedKeys)

      expect(headers.get('Content-Type')).toBe('application/json')
      expect(headers.get('Cache-Control')).toBe('no-cache')
      expect(headers.get('X-Request-Id')).toBe('8083a69d-04d6-4dcd-854e-33400a76e23d')

      testRequest.flush({})
    });

    it.each([
      { request: 'https://google.com/api/user/me', expected: 'https://google.com/api/user/me' },
      { request: 'www.example.com/task/abc', expected: 'www.example.com/task/abc' },
      { request: 'wikipedia.com?from=abc&id=9999', expected: 'wikipedia.com?from=abc&id=9999' },
      { request: 'task/dogs', expected: 'task/dogs' },
      { request: 'smtp://mail.com', expected: 'smtp://mail.com' },
      { request: '', expected: '' }
    ])('should not append the api url when the request url is $request', ({ request, expected }) => {
      sendGetRequest(request)

      testRequest = httpTesting.expectOne(expected)
      testRequest.flush({})
    });

    it.each([
      { request: '/task/999', expected: `${apiUrl}/task/999` },
      { request: '///user/me', expected: `${apiUrl}///user/me` },
      { request: '/difficulty/8?status=TODO&time=11', expected: `${apiUrl}/difficulty/8?status=TODO&time=11` },
      { request: '/status/DONE#other_results', expected: `${apiUrl}/status/DONE#other_results` },
    ])('should append the api url to the request when the request url is $request', ({ request, expected }) => {
      sendGetRequest(request)

      testRequest = httpTesting.expectOne(expected)
      testRequest.flush({})
    });
  })

  describe("response", () => {
    describe("success", () => {
      it('should not edit the body of the response and pass it to the subscriber', () => {
        const expectedBody: Record<string, unknown> = {
          user_id: 1234,
          friend_with: [
            9876,
            9999,
            18,
            21,
            555555555
          ],
          is_available: true
        }

        sendGetRequest("/user/1234")

        testRequest = httpTesting.expectOne(`${apiUrl}/user/1234`)
        testRequest.flush(expectedBody)

        expect(error).toBeUndefined()
        expect(response).toEqual(expectedBody)
      });

      it("should not edit the response's headers", () => {
        let headers: HttpHeaders | undefined = undefined

        httpClient.get('/time/6', { observe: 'response' }).subscribe({
          next: value => headers = value.headers,
          error: err => error = err
        })

        testRequest = httpTesting.expectOne(`${apiUrl}/time/6`)
        testRequest.flush({}, {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
            'ETag': '"33a64df551425fcc55e4d42a148795d9f25f89d4"',
            'Content-Language': 'fr-FR',
            'X-RateLimit-Remaining': '42',
          }
        })

        const expectedKeys: string[] = [
          'Content-Type',
          'Cache-Control',
          'ETag',
          'Content-Language',
          'X-RateLimit-Remaining',
        ]

        expect(error).toBeUndefined()
        expect(headers).toBeDefined()
        expect(headers!.keys()).toEqual(expectedKeys)

        expect(headers!.get('Content-Type')).toBe('application/json')
        expect(headers!.get('Cache-Control')).toBe('no-store')
        expect(headers!.get('ETag')).toBe('"33a64df551425fcc55e4d42a148795d9f25f89d4"')
        expect(headers!.get('Content-Language')).toBe('fr-FR')
        expect(headers!.get('X-RateLimit-Remaining')).toBe('42')
      });
    })

    describe("error", () => {
      it.each(HTTP_ERRORS_TEST_CASES)('should forward the error to the subscriber when having a HTTP $code $caseName response', ({ code, message }) => {
        sendGetRequest(`/task/99`)

        testRequest = httpTesting.expectOne(`${apiUrl}/task/99`)
        testRequest.flush({ message: message }, { status: code, statusText: message })

        expect(response).toBeUndefined()

        expect(error).toBeInstanceOf(HttpErrorResponse)
        expect((error as HttpErrorResponse).status).toBe(code)
        expect((error as HttpErrorResponse).error).toEqual({ message: message })
      })
    })
  })

})
