import {Component, output} from "@angular/core";
import {LoginFormOutputPayload} from "../../component/auth/login-form/login-form.component";
import {LoginResponse} from "../../core/model/auth";

/**
 * Mock of the "Login form" component, with just the input/output.
 * @see LoginFormComponent
 */
@Component({
  selector: 'app-login-form',
  standalone: true,
  template: '<div></div>'
})
export class MockedLoginFormComponent {
  public readonly loginSubmit = output<LoginFormOutputPayload>()
}

export type SingleLoginFormOutputCase = {
  caseName: string,
  data: LoginFormOutputPayload,
}

/**
 * Tests cases for when the MockedTaskRessourceForm outputs data.
 */
export const LOGIN_FORM_OUTPUT_CASES: SingleLoginFormOutputCase[] = [
  {
    caseName: 'Normal fields',
    data: {
      username: 'john_user',
      password: 'password'
    },
  },
  {
    caseName: 'with spaces at the start and the end of the username and password',
    data: {
      username: ' '.repeat(18) + 'abc' + ' '.repeat(9),
      password: ' '.repeat(31) + 'zyx' + ' '.repeat(2)
    }
  }
]

/** Normal data submitted by the mocked login form */
export const LOGIN_FORM_MOCK_SUBMITTED_DATA: LoginFormOutputPayload = {
  username: 'john_username',
  password: 'password123'
}

/** What will be returned by the "authService.login" method */
export const AUTH_SERVICE_RETURNED_LOGIN_DATA: LoginResponse = {
  token: 'header.payload.signature',
  user: {
    id: 1,
    username: 'john_user',
    displayName: 'John User',
  }
}
