import {Component, output} from "@angular/core";
import {RegisterFormOutputPayload} from "../../component/auth/register-form/register-form.component";
import {RegisterResponse} from "../../core/model/auth";

/**
 * Mock of the "Register form" component, with just the input/output.
 * @see RegisterFormComponent
 */
@Component({
  selector: 'app-register-form',
  standalone: true,
  template: '<div></div>'
})
export class MockedRegisterFormComponent {
  public readonly registerSubmit = output<RegisterFormOutputPayload>()
}

export type SingleRegisterFormOutputCase = {
  caseName: string,
  data: RegisterFormOutputPayload,
}

/**
 * Tests cases for when the MockedRegisterFormComponent outputs data.
 */
export const REGISTER_FORM_OUTPUT_CASES: SingleRegisterFormOutputCase[] = [
  {
    caseName: 'every field filled',
    data: {
      username: 'john_user',
      password: 'password',
      displayName: 'John User',
    },
  },
  {
    caseName: 'without a display name',
    data: {
      username: 'jane_user',
      password: 'password123',
    },
  },
  {
    caseName: 'with spaces at the start and the end of every field',
    data: {
      username: ' '.repeat(4) + 'abc' + ' '.repeat(7),
      password: ' '.repeat(12) + 'zyxwvuts' + ' '.repeat(3),
      displayName: ' '.repeat(2) + 'John' + ' '.repeat(5),
    },
  },
]

/** Normal data submitted by the mocked register form */
export const REGISTER_FORM_MOCK_SUBMITTED_DATA: RegisterFormOutputPayload = {
  username: 'john_username',
  password: 'password123',
  displayName: 'John Username',
}

/** What will be returned by the "authService.register" method */
export const AUTH_SERVICE_RETURNED_REGISTER_DATA: RegisterResponse = {
  id: 3,
  username: 'john_username',
  displayName: 'John Username',
}
