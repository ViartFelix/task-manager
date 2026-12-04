export type SingleHttpErrorTestCase = {
  caseName: string,
  code: number,
  message: string
}

/** Commonly encountered HTTP errors. */
export const HTTP_ERRORS_TEST_CASES: SingleHttpErrorTestCase[] = [
  { caseName: 'Bad request', code: 400, message: 'Bad Request' },
  { caseName: 'Not auth', code: 401, message: 'Unauthorized' },
  { caseName: 'Not found', code: 404, message: 'Not found' },
  { caseName: 'Conflict error', code: 409, message: 'Conflict' },
  { caseName: 'Server error', code: 500, message: 'Internal server error' },
]
