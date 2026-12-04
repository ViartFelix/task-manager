import {TaskStatus} from "../../core/enum/model/task-status";
import {TaskService} from "../../service/task.service";
import {TestBed} from "@angular/core/testing";
import {TestProviders} from "../test-providers";
import {HttpTestingController, TestRequest} from "@angular/common/http/testing";
import {environment} from "../../../environments/environment";
import {SingleRawTask, TaskRawServerResponse} from "../../core/model/task";
import {HTTP_ERRORS_TEST_CASES} from "../mock/http/http-responses.mock";
import {
  CreateTaskNormalResponse,
  GetAllTasksNormalResponse,
  GetOneTaskNormalResponse,
  MinimalTaskRequest,
  UpdateTaskNormalRequest,
  UpdateTaskNormalResponse
} from "../mock/http/task-requests-responses.mock";
import {HttpErrorResponse} from "@angular/common/http";
import {TaskRessourceFormPayload} from "../../component/task/task-ressource-form/task-ressource-form.component";

const baseApiUrl: string = environment.api.url

/**
 * Task ids used to check that the id is put as-is in the URL.
 * The service does not validate the id: that is the API's job.
 */
const ID_TEST_CASES: { id: number }[] = [
  { id: 0 },
  { id: 1 },
  { id: 50 },
  { id: -1 },
  { id: -9999 },
  { id: 12345678910111 },
  { id: Number.MIN_SAFE_INTEGER },
  { id: Number.MAX_SAFE_INTEGER },
]

describe('Task Service', () => {
  let service: TaskService;
  let httpTesting: HttpTestingController;
  let testRequest: TestRequest

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...TestProviders
      ]
    })

    service = TestBed.inject(TaskService)
    httpTesting = TestBed.inject(HttpTestingController)
  })

  afterEach(() => {
    // Fails the test if a request was sent but never handled (flush).
    httpTesting.verify()
    jest.restoreAllMocks()
  })

  describe("properties", () => {
    describe("url", () => {
      it('should target the /task endpoint of the API', () => {
        expect(service.url).toBe(`${baseApiUrl}/task`)
      });
    })
  })

  describe("methods", () => {
    describe("getTaskStatusString", () => {
      it.each([
        { enumCase: TaskStatus.TODO, expected: 'todo' },
        { enumCase: TaskStatus.IN_PROGRESS, expected: 'in progress' },
        { enumCase: TaskStatus.IN_REVIEW, expected: 'in review' },
        { enumCase: TaskStatus.DONE, expected: 'done' },
        { enumCase: 'unknown' as TaskStatus, expected: 'unknown' }
      ])("should return '$expected' when the status is $enumCase", ({ enumCase, expected }) => {
        expect(service.getTaskStatusString(enumCase)).toBe(expected)
      })
    })

    describe("getTaskStatusEnumFromStr", () => {
      it.each([
        { string: 'Done', expected: TaskStatus.DONE },
        { string: 'IN_PROGRESS', expected: TaskStatus.IN_PROGRESS },
        { string: 'in progress', expected: TaskStatus.IN_PROGRESS },
        { string: 'in_review', expected: TaskStatus.IN_REVIEW },
        { string: 'in-review', expected: TaskStatus.IN_REVIEW },
        { string: 'TOdO', expected: TaskStatus.TODO },
        { string: 'do-N_ e', expected: undefined },
        { string: 't-o d o', expected: undefined },
        { string: 'something else !', expected: undefined }
      ])("should return $expected when the string is $string", ({ string, expected }) => {
        const result: TaskStatus | undefined = service.getTaskStatusEnumFromStr(string)

        if( undefined === expected ) {
          expect(result).toBeUndefined()
        } else {
          expect(result).toBe(expected)
        }
      })
    })

    describe("getAllTasks", () => {
      let response: TaskRawServerResponse | undefined = undefined;
      let error: HttpErrorResponse | undefined = undefined;

      beforeEach(() => {
        service.getAllTasks().subscribe({
          next: value => response = value,
          error: err => error = err
        })

        testRequest = httpTesting.expectOne({
          url: `${baseApiUrl}/task`,
          method: 'GET'
        })
      })

      afterEach(() => {
        response = undefined
        error = undefined
      })

      it('should return the raw response to the subscriber', () => {
        testRequest.flush(GetAllTasksNormalResponse)

        expect(response).toEqual(GetAllTasksNormalResponse)
        expect(error).toBeUndefined()
      });

      it.each(HTTP_ERRORS_TEST_CASES)('should transmit the error to the subscriber when a server error occurs ($code $caseName)', ({ code, message }) => {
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
      })
    })

    describe("getOneTask", () => {
      let response: SingleRawTask | undefined = undefined;
      let error: HttpErrorResponse | undefined = undefined;

      afterEach(() => {
        response = undefined
        error = undefined
      })

      describe("edge cases", () => {
        it.each(ID_TEST_CASES)('should make a GET request to /task/$id', ({ id }) => {
          service.getOneTask(id).subscribe({
            next: value => response = value,
            error: err => error = err
          })

          testRequest = httpTesting.expectOne({
            url: `${baseApiUrl}/task/${id}`,
            method: 'GET'
          })

          testRequest.flush(GetOneTaskNormalResponse)
        });
      })

      describe("observable-related", () => {
        beforeEach(() => {
          service.getOneTask(5).subscribe({
            next: value => response = value,
            error: err => error = err
          })

          testRequest = httpTesting.expectOne({
            url: `${baseApiUrl}/task/5`,
            method: 'GET'
          })
        })

        it('should return the raw response to the observer upon success', () => {
          testRequest.flush(GetOneTaskNormalResponse)

          expect(response).toBeTruthy()
          expect(response).toEqual(GetOneTaskNormalResponse)

          expect(error).toBeUndefined()
        });

        it.each(HTTP_ERRORS_TEST_CASES)('should transmit the error to the subscriber when a server error occurs ($code $caseName)', ({ code, message }) => {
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
        })
      })
    })

    describe("createTask", () => {
      const taskPayload: TaskRessourceFormPayload = {
        name: 'pet the dog',
        description: 'the cute samoyede',
        status: TaskStatus.DONE,
        difficulty: 11,
      }

      describe("edge-cases", () => {
        it.each([
          { caseName: 'with optional fields', payload: taskPayload },
          { caseName: 'only required fields', payload: MinimalTaskRequest },
        ])('should send the payload as-is in the body of a POST request to /task ($caseName)', ({ payload }) => {
          service.createTask(payload).subscribe()

          testRequest = httpTesting.expectOne({
            url: `${baseApiUrl}/task`,
            method: 'POST'
          })

          // toStrictEqual: no field must be added (e.g. an "undefined" key) nor removed.
          expect(testRequest.request.body).toStrictEqual(payload)

          testRequest.flush(CreateTaskNormalResponse)
        });
      })

      describe("observable-related", () => {
        const expectedResponse: SingleRawTask = CreateTaskNormalResponse

        let response: SingleRawTask | undefined = undefined;
        let error: HttpErrorResponse | undefined = undefined;

        beforeEach(() => {
          service.createTask(taskPayload).subscribe({
            next: value => response = value,
            error: err => error = err
          })

          testRequest = httpTesting.expectOne({
            url: `${baseApiUrl}/task`,
            method: 'POST'
          })
        })

        afterEach(() => {
          response = undefined
          error = undefined
        })

        it('should return an observable with the raw response', () => {
          testRequest.flush(expectedResponse)

          expect(response).not.toBeUndefined()
          expect(response).toEqual(expectedResponse)

          expect(error).toBeUndefined()
        })

        it.each(HTTP_ERRORS_TEST_CASES)('should transmit the error to the subscriber when a server error occurs ($code $caseName)', ({ code, message }) => {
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
        })
      })
    })

    describe("updateTask", () => {
      let response: SingleRawTask | undefined = undefined;
      let error: HttpErrorResponse | undefined = undefined;

      afterEach(() => {
        response = undefined
        error = undefined
      })

      describe("edge-cases", () => {
        it.each(ID_TEST_CASES)('should make a PUT request to /task/$id', ({ id }) => {
          service.updateTask(id, UpdateTaskNormalRequest).subscribe()

          testRequest = httpTesting.expectOne({
            url: `${baseApiUrl}/task/${id}`,
            method: 'PUT'
          })

          testRequest.flush(UpdateTaskNormalResponse)
        });

        it.each([
          { caseName: 'with optional fields', payload: UpdateTaskNormalRequest },
          { caseName: 'only required fields', payload: MinimalTaskRequest },
        ])('should send the payload as-is in the request body ($caseName)', ({ payload }) => {
          service.updateTask(15, payload).subscribe()

          testRequest = httpTesting.expectOne({
            url: `${baseApiUrl}/task/15`,
            method: 'PUT'
          })

          // toStrictEqual: no field must be added (e.g. an "undefined" key) nor removed.
          expect(testRequest.request.body).toStrictEqual(payload)

          testRequest.flush(UpdateTaskNormalResponse)
        });
      })

      describe("observable-related", () => {
        beforeEach(() => {
          service.updateTask(15, UpdateTaskNormalRequest).subscribe({
            next: value => response = value,
            error: err => error = err
          })

          testRequest = httpTesting.expectOne({
            url: `${baseApiUrl}/task/15`,
            method: 'PUT'
          })
        })

        it('should return the raw response to the subscriber upon success', () => {
          testRequest.flush(UpdateTaskNormalResponse)

          expect(response).toEqual(UpdateTaskNormalResponse)
          expect(error).toBeUndefined()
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
        })
      })
    })

    describe("deleteOneTask", () => {
      let next: jest.Mock<void, [void]>;
      let complete: jest.Mock<void, []>;
      let error: HttpErrorResponse | undefined = undefined;

      beforeEach(() => {
        next = jest.fn()
        complete = jest.fn()
      })

      afterEach(() => {
        error = undefined
      })

      describe("edge-cases", () => {
        it.each(ID_TEST_CASES)('should make a DELETE request to /task/$id', ({ id }) => {
          service.deleteOneTask(id).subscribe()

          testRequest = httpTesting.expectOne({
            url: `${baseApiUrl}/task/${id}`,
            method: 'DELETE'
          })

          // A DELETE request has no body.
          expect(testRequest.request.body).toBeNull()

          testRequest.flush(null, { status: 204, statusText: 'No Content' })
        });
      })

      describe("observable-related", () => {
        beforeEach(() => {
          service.deleteOneTask(15).subscribe({
            next,
            complete,
            error: err => error = err
          })

          testRequest = httpTesting.expectOne({
            url: `${baseApiUrl}/task/15`,
            method: 'DELETE'
          })
        })

        it('should emit once then complete when the server answers 204 No Content', () => {
          testRequest.flush(null, { status: 204, statusText: 'No Content' })

          expect(next).toHaveBeenCalledTimes(1)
          expect(complete).toHaveBeenCalledTimes(1)
          expect(error).toBeUndefined()
        });

        it.each(HTTP_ERRORS_TEST_CASES)('should transmit the error to the subscriber when a server error occurs ($code $caseName)', ({ code, message }) => {
          testRequest.flush(
            { message },
            {
              status: code,
              statusText: 'Error!'
            }
          )

          expect(next).not.toHaveBeenCalled()
          expect(complete).not.toHaveBeenCalled()

          expect(error).not.toBeUndefined()
          expect(error!.status).toBe(code)
          expect(error!.error.message).toBe(message)
        })
      })
    })
  })
});
