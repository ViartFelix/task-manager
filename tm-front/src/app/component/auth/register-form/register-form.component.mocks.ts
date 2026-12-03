import {RegisterFormComponent, RegisterFormOutputPayload} from "./register-form.component";
import {ValidationErrorKey} from "../../../core/type/validation-error-key";
import {
  AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS, AUTH_REGISTER_PASSWORD_MAX_CHARS, AUTH_REGISTER_PASSWORD_MIN_CHARS,
  AUTH_REGISTER_USERNAME_MAX_CHARS,
  AUTH_REGISTER_USERNAME_MIN_CHARS
} from "../../../core/model/auth";
import {PasswordVisibilityFieldType} from "../../../core/type/forms";

export type RegisterFormFields = ReturnType<RegisterFormComponent['registerForm']['getRawValue']>

export type RegisterFormSingleCase = {
  /** Name of the test case. */
  name: string,
  /** Input data for the component to feed */
  initial: Record<keyof RegisterFormFields, string | null>,
  expected: {
    /** Expected output from the emit event */
    output: RegisterFormOutputPayload,
    /** Expected value in the fields */
    //field: RegisterFormFields
  }
}

/**
 * Dict for matching the expected object keys with the "data-testid" in the component's HTML
 * Key is the related field name
 * Value is the "data-testid" in the component's HTML
 */
export const TEST_ID_KEY_NAME_DICT: Record<keyof RegisterFormFields, string> = {
  username: 'input-username-target',
  password: 'input-password-target',
  displayName: 'input-d-name-target'
}

/**
 * Matches field names with their associated error display.
 * Key is the related field name
 * Value is the "data-testid" of the node that holds the text of the form field error.
 */
export const TEST_ID_FIELDS_ERRORS_DICT: Record<keyof RegisterFormFields, string> = {
  username: 'input-username-error-display',
  password: 'input-password-error-display',
  displayName: 'input-d-name-error-display'
}

/**
 * Test cases for the form.
 * Keep in mind all the cases listed bellow MUST pass the validation,
 * else the test case is not valid in the first place.
 */
export const REGISTER_FORM_CASES: RegisterFormSingleCase[] = [
  {
    name: 'normal register with all fields',
    initial: {
      username: 'john_user',
      password: 'password',
      displayName: 'John User'
    },
    expected: {
      output: {
        username: 'john_user',
        password: 'password',
        displayName: 'John User'
      },
    }
  },
  {
    name: 'without the display name (null)',
    initial: {
      username: 'john_user_wow',
      password: 'password123',
      displayName: null
    },
    expected: {
      output: {
        username: 'john_user_wow',
        password: 'password123',
      },
    }
  },
  {
    name: 'without the display name (empty string)',
    initial: {
      username: 'john_user_wow',
      password: 'password123',
      displayName: ''
    },
    expected: {
      output: {
        username: 'john_user_wow',
        password: 'password123',
      },
    }
  }
]

export type RegisterFormSingleInvalidCase = {case: string, value: unknown, error: ValidationErrorKey}
export type RegisterFormAllInvalidCases = Record<keyof RegisterFormFields, RegisterFormSingleInvalidCase[]>

/**
 * Invalid test cases for the fields.
 */
export const REGISTER_FORM_INVALID_CASES: RegisterFormAllInvalidCases = {
  username: [
    { case: 'when empty (required)', value: '', error: 'required'},
    { case: 'when null (required)', value: null, error: 'required' },
    { case: 'with only spaces', value: ' '.repeat(15), error: 'notBlankValidator' },
    { case: `with ${AUTH_REGISTER_USERNAME_MAX_CHARS + 1} characters`, value: 'a'.repeat(AUTH_REGISTER_USERNAME_MAX_CHARS + 1), error: 'maxlength' },
    { case: `with ${AUTH_REGISTER_USERNAME_MIN_CHARS - 1} characters`, value: 'a'.repeat(AUTH_REGISTER_USERNAME_MIN_CHARS - 1), error: 'minlength' },
  ],
  password: [
    { case: 'when empty (required)', value: '', error: 'required'},
    { case: 'when null (required)', value: null, error: 'required' },
    { case: 'with only spaces', value: ' '.repeat(15), error: 'notBlankValidator' },
    { case: `with ${AUTH_REGISTER_PASSWORD_MAX_CHARS + 1} characters`, value: 'a'.repeat(AUTH_REGISTER_PASSWORD_MAX_CHARS + 1), error: 'maxlength' },
    { case: `with ${AUTH_REGISTER_PASSWORD_MIN_CHARS - 1} characters`, value: 'a'.repeat(AUTH_REGISTER_PASSWORD_MIN_CHARS - 1), error: 'minlength' },
  ],
  displayName: [
    { case: `with ${AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS + 1} characters`, value: 'a'.repeat(AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS + 1), error: 'maxlength'}
  ]
}

export type RegisterFormSingleValidCase = { case: string, value: unknown }
export type RegisterFormAllValidCases = Record<keyof RegisterFormFields, RegisterFormSingleValidCase[]>

/**
 * Valid test cases, often edge cases.
 */
export const REGISTER_FORM_VALID_CASES: RegisterFormAllValidCases = {
  username: [
    { case: `with ${AUTH_REGISTER_USERNAME_MIN_CHARS} characters`, value: 'a'.repeat(AUTH_REGISTER_USERNAME_MIN_CHARS) },
    { case: `with ${AUTH_REGISTER_USERNAME_MIN_CHARS + 1} characters`, value: 'a'.repeat(AUTH_REGISTER_USERNAME_MIN_CHARS + 1) },
    { case: `with ${AUTH_REGISTER_USERNAME_MAX_CHARS} characters`, value: 'a'.repeat(AUTH_REGISTER_USERNAME_MAX_CHARS) },
    { case: `with ${AUTH_REGISTER_USERNAME_MAX_CHARS - 1} characters`, value: 'a'.repeat(AUTH_REGISTER_USERNAME_MAX_CHARS - 1) },
    { case: 'with spaces before, in the middle and after', value: '   abc  cdef      g  hij     ' },
  ],
  password: [
    { case: `with ${AUTH_REGISTER_PASSWORD_MIN_CHARS} characters`, value: 'a'.repeat(AUTH_REGISTER_PASSWORD_MIN_CHARS) },
    { case: `with ${AUTH_REGISTER_PASSWORD_MIN_CHARS + 1} characters`, value: 'a'.repeat(AUTH_REGISTER_PASSWORD_MIN_CHARS + 1) },
    { case: `with ${AUTH_REGISTER_PASSWORD_MAX_CHARS} characters`, value: 'a'.repeat(AUTH_REGISTER_PASSWORD_MAX_CHARS) },
    { case: `with ${AUTH_REGISTER_PASSWORD_MAX_CHARS - 1} characters`, value: 'a'.repeat(AUTH_REGISTER_PASSWORD_MAX_CHARS - 1) },
    { case: 'with spaces before, in the middle and after', value: ' kl    mnopq     rs  ' },
  ],
  displayName: [
    { case: 'with empty string', value: '' },
    { case: 'with null', value: null },
    { case: `with ${AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS} characters`, value: 'a'.repeat(AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS) },
    { case: `with ${AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS - 1} characters`, value: 'a'.repeat(AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS - 1) },
  ]
}

/**
 * Const that holds a valid form's fields.
 * Declared before the cases that spread it (a const can't be used before its declaration).
 */
export const REGISTER_FORM_VALID_FIELDS: Record<keyof RegisterFormFields, string | null> = {
  username: 'john_password',
  password: 'password',
  displayName: 'John User yay'
}

export type RegisterFormSingleInvalidFormCase = {
  /** Name of the test case. */
  name: string,
  /** Input data for the component to feed */
  initial: Record<keyof RegisterFormFields, string | null>,
}

/**
 * Whole forms that MUST NOT pass the validation (one invalid field each, except the last one).
 */
export const REGISTER_FORM_INVALID_FORMS: RegisterFormSingleInvalidFormCase[] = [
  {
    name: 'username too short',
    initial: { ...REGISTER_FORM_VALID_FIELDS, username: 'a'.repeat(AUTH_REGISTER_USERNAME_MIN_CHARS - 1) },
  },
  {
    name: 'password too short',
    initial: { ...REGISTER_FORM_VALID_FIELDS, password: 'a'.repeat(AUTH_REGISTER_PASSWORD_MIN_CHARS - 1) },
  },
  {
    name: 'blank password',
    initial: { ...REGISTER_FORM_VALID_FIELDS, password: ' '.repeat(AUTH_REGISTER_PASSWORD_MIN_CHARS) },
  },
  {
    name: 'display name too long',
    initial: { ...REGISTER_FORM_VALID_FIELDS, displayName: 'a'.repeat(AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS + 1) },
  },
  {
    name: 'every field empty',
    initial: { username: '', password: '', displayName: '' },
  },
]

export type PasswordToggleSingleCase = {
  /** Number of clicks on the "see password" button. */
  clicks: number,
  /** Expected "type" attribute of the password input. */
  fieldType: PasswordVisibilityFieldType,
  /** Expected (lowercase) text of the button. */
  buttonText: string,
}

/**
 * Expected state of the password field and its toggle button after N clicks.
 * Odd number of clicks: password visible. Even number: password hidden.
 * Written by hand (no computing from the parity) so the tests really check the behavior.
 */
export const PASSWORD_TOGGLE_CASES: PasswordToggleSingleCase[] = [
  { clicks: 1, fieldType: 'text', buttonText: 'hide password' },
  { clicks: 2, fieldType: 'password', buttonText: 'see password' },
  { clicks: 3, fieldType: 'text', buttonText: 'hide password' },
  { clicks: 4, fieldType: 'password', buttonText: 'see password' },
  { clicks: 7, fieldType: 'text', buttonText: 'hide password' },
  { clicks: 10, fieldType: 'password', buttonText: 'see password' },
]

/** Names of all the form controls. */
export const REGISTER_FORM_FIELD_NAMES = Object.keys(TEST_ID_KEY_NAME_DICT) as (keyof RegisterFormFields)[]
