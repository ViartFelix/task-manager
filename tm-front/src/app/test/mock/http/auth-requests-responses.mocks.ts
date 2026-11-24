import {RegisterRequest, RegisterResponse} from "../../../core/model/auth";

/** Mock of a "normal" user requesting to register an account. */
export const RegisterNormalUserRequest: RegisterRequest = {
  username: 'john_user',
  displayName: 'John User',
  password: 'password'
}

/** Mock server response of a "normal" user requesting to register an account. */
export const RegisterNormalUserResponse: RegisterResponse = {
  id: 1,
  username: 'john_user',
  displayName: 'John User',
}
