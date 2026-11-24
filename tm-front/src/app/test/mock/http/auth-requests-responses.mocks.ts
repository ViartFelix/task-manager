import {LoginRequest, LoginResponse, RegisterRequest, RegisterResponse} from "../../../core/model/auth";
import {NormalAuthUser} from "../model/user.mocks";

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

export const LoginNormalUserRequest: LoginRequest = {
  username: 'john_user',
  password: 'password'
}

export const LoginNormalUserResponse: LoginResponse = {
  token: 'header.payload.signature',
  user: NormalAuthUser
}
