import {UserService} from "../../service/user.service";
import {TestBed} from "@angular/core/testing";
import {HttpTestingController, TestRequest} from "@angular/common/http/testing";
import {TestProviders} from "../test-providers";
import {environment} from "../../../environments/environment";
import {WhoAmIResponse} from "../../core/model/user";
import {HttpErrorResponse} from "@angular/common/http";
import {
  WhoAmINormalUserResponse,
  WhoAmIWithoutOptionalFieldsResponse
} from "../mock/http/user-requests-responses.mocks";
import {HTTP_ERRORS_TEST_CASES} from "../mock/http/http-responses.mock";

/**
 * Base URL for the API requests.
 */
const BaseApiUrl: string = `${environment.api.url}/user`

describe('User Service', () => {
  let service: UserService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...TestProviders
      ]
    })

    service = TestBed.inject(UserService)
    httpTesting = TestBed.inject(HttpTestingController)
  })

  afterEach(() => {
    // Fails the test if a request was sent but never handled (flush).
    httpTesting.verify()
    jest.restoreAllMocks()
  })

  describe('methods', () => {
    describe('whoAmI', () => {
      let testRequest: TestRequest;
      let response: WhoAmIResponse | undefined;
      let error: HttpErrorResponse | undefined;

      beforeEach(() => {
        service
          .whoAmI()
          .subscribe({
            next: value => response = value,
            error: err => error = err
          })

        testRequest = httpTesting.expectOne({
          url: `${BaseApiUrl}/whoami`,
          method: 'GET'
        })
      })

      afterEach(() => {
        response = undefined
        error = undefined
      })

      it('should not send any body', () => {
        testRequest.flush(WhoAmINormalUserResponse)

        expect(testRequest.request.body).toBeNull()
      });

      it.each([
        { caseName: 'all fields', serverResponse: WhoAmINormalUserResponse },
        { caseName: 'null display name', serverResponse: WhoAmIWithoutOptionalFieldsResponse },
      ])('should return the raw server response (not mapped) to the subscriber ($caseName)', ({ serverResponse }) => {
        testRequest.flush(serverResponse)

        expect(response).toEqual(serverResponse)
        expect(error).toBeUndefined()
      });

      it('should keep a null display name as null (no mapping to undefined)', () => {
        testRequest.flush(WhoAmIWithoutOptionalFieldsResponse)

        expect(response!.displayName).toBeNull()
      });

      it.each(HTTP_ERRORS_TEST_CASES)('should transmit the error to the subscriber when a server error occurs ($code $caseName)', ({ code, message }) => {
        testRequest.flush(
          { message },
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

      it('should send a new request on each call (no caching)', () => {
        testRequest.flush(WhoAmINormalUserResponse)

        service.whoAmI().subscribe()

        httpTesting
          .expectOne({
            url: `${BaseApiUrl}/whoami`,
            method: 'GET'
          })
          .flush(WhoAmINormalUserResponse)
      });
    })
  })
})
