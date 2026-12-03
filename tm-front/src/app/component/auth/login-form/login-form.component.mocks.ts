import {ValidationErrorKey} from "../../../core/type/validation-error-key";
import {LoginFormComponent, LoginFormOutputPayload} from "./login-form.component";
import {
  AUTH_LOGIN_PASSWORD_MAX_CHARS, AUTH_LOGIN_PASSWORD_MIN_CHARS,
  AUTH_LOGIN_USERNAME_MAX_CHARS, AUTH_LOGIN_USERNAME_MIN_CHARS,
} from "../../../core/model/auth";

export type LoginFormFields = ReturnType<LoginFormComponent['loginForm']['getRawValue']>

export type LoginFormSingleCase = {
  /** Name of the test case. */
  name: string,
  /** Input data for the component to feed */
  initial: Record<keyof LoginFormFields, string | null>,
  expected: {
    /** Expected output from the emit event */
    output: LoginFormOutputPayload,
    /** Expected value in the fields */
    //field: LoginFormFields
  }
}

/**
 * Test cases for the form.
 * Keep in mind all the cases listed bellow MUST pass the validation,
 * else the test case is not valid in the first place.
 */
export const LOGIN_FORM_CASES: LoginFormSingleCase[] = [
  {
    name: 'normal login',
    initial: {
      username: 'john_user',
      password: 'password'
    },
    expected: {
      output: {
        username: 'john_user',
        password: 'password'
      },
    }
  },
  {
    name: 'with spaces before and after username and password',
    initial: {
      username: ' '.repeat(15) + 'john_user' + ' '.repeat(8),
      password: ' '.repeat(9) + 'password' + ' '.repeat(31),
    },
    expected: {
      output: {
        username: ' '.repeat(15) + 'john_user' + ' '.repeat(8),
        password: ' '.repeat(9) + 'password' + ' '.repeat(31),
      }
    }
  }
]

export type LoginFormSingleInvalidCase = {case: string, value: unknown, error: ValidationErrorKey}
export type LoginFormAllInvalidCases = Record<keyof LoginFormFields, LoginFormSingleInvalidCase[]>

export const LOGIN_FORM_INVALID_CASES: LoginFormAllInvalidCases = {
  username: [
    { case: 'when empty (required)', value: '', error: 'required'},
    { case: 'when null (required)', value: null, error: 'required' },
    { case: 'with only spaces', value: ' '.repeat(15), error: 'notBlankValidator' },
    { case: `with ${AUTH_LOGIN_USERNAME_MAX_CHARS + 1} characters`, value: 'a'.repeat(AUTH_LOGIN_USERNAME_MAX_CHARS + 1), error: 'maxlength' },
    // Enable if the AUTH_LOGIN_USERNAME_MIN_CHARS is higher than 1.
    // AUTH_LOGIN_USERNAME_MIN_CHARS is 0 (for now, might change in the future).
    // This means that if we check for minLength, it's the "required" rule that will trigger,
    // thus making this test case not do what it's supposed to test.
    //{ case: `with ${AUTH_LOGIN_USERNAME_MIN_CHARS - 1} characters`, value: 'a'.repeat(AUTH_LOGIN_USERNAME_MIN_CHARS - 1), error: 'minlength' },
  ],
  password: [
    { case: 'when empty (required)', value: '', error: 'required' },
    { case: 'when null (required)', value: null, error: 'required' },
    { case: 'with only spaces', value: ' '.repeat(31), error: 'notBlankValidator' },
    { case: `with ${AUTH_LOGIN_PASSWORD_MAX_CHARS + 1} characters`, value: 'a'.repeat(AUTH_LOGIN_PASSWORD_MAX_CHARS + 1), error: 'maxlength' },
    // Same here with password (see the big comment above).
    //{ case: `with ${AUTH_LOGIN_PASSWORD_MIN_CHARS - 1} characters`, value: 'a'.repeat(AUTH_LOGIN_PASSWORD_MIN_CHARS - 1), error: 'minlength' },
  ]
}

export type LoginFormSingleValidCase = { case: string, value: unknown }
export type LoginFormAllValidCases = Record<keyof LoginFormFields, LoginFormSingleValidCase[]>

export const LOGIN_FORM_VALID_CASES: LoginFormAllValidCases = {
  username: [
    { case: `with ${AUTH_LOGIN_USERNAME_MIN_CHARS + 1} characters`, value: 'a'.repeat(AUTH_LOGIN_USERNAME_MIN_CHARS + 1) },
    // See the big comment above for why this case is disabled
    //{ case: `with ${AUTH_LOGIN_USERNAME_MIN_CHARS} characters`, value: 'a'.repeat(AUTH_LOGIN_USERNAME_MIN_CHARS) },
    { case: `with ${AUTH_LOGIN_USERNAME_MAX_CHARS - 1} characters`, value: 'a'.repeat(AUTH_LOGIN_USERNAME_MAX_CHARS - 1) },
    { case: `with ${AUTH_LOGIN_USERNAME_MAX_CHARS} characters`, value: 'a'.repeat(AUTH_LOGIN_USERNAME_MAX_CHARS) },
    { case: 'with spaces between characters', value: 'abc' + ' '.repeat(50) + 'def' },
  ],
  password: [
    { case: `with ${AUTH_LOGIN_PASSWORD_MIN_CHARS + 1} characters`, value: 'a'.repeat(AUTH_LOGIN_PASSWORD_MIN_CHARS + 1) },
    // See the big comment above for why this case is disabled
    //{ case: `with ${AUTH_LOGIN_PASSWORD_MIN_CHARS} characters`, value: 'a'.repeat(AUTH_LOGIN_PASSWORD_MIN_CHARS) },
    { case: `with ${AUTH_LOGIN_PASSWORD_MAX_CHARS - 1} characters`, value: 'a'.repeat(AUTH_LOGIN_PASSWORD_MAX_CHARS - 1) },
    { case: `with ${AUTH_LOGIN_PASSWORD_MAX_CHARS} characters`, value: 'a'.repeat(AUTH_LOGIN_PASSWORD_MAX_CHARS) },
    { case: 'with spaces between characters', value: 'abc' + ' '.repeat(50) + 'def' },
  ]
}

/**
 * Dict for matching the expected object keys with the "data-testid" in the component's HTML
 * Key is the key in the 'expected' object.
 * Value is the "data-testid" in the component's HTML
 */
export const TEST_ID_KEY_NAME_DICT: Record<keyof LoginFormFields, string> = {
  username: 'input-username-target',
  password: 'input-password-target',
}

/** Names of all the form controls. */
export const LOGIN_FORM_FIELD_NAMES = Object.keys(TEST_ID_KEY_NAME_DICT) as (keyof LoginFormFields)[]

