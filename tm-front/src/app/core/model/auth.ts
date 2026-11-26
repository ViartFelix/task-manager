import {SingleRawUser} from "./user";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string,
  user: SingleRawUser
}

// ---

export interface RegisterRequest {
  username: string;
  password: string;
  displayName?: string;
}

export interface RegisterResponse extends SingleRawUser {}

// ---

export const AUTH_LOGIN_USERNAME_MIN_CHARS: number = 0
export const AUTH_LOGIN_USERNAME_MAX_CHARS: number = 255

export const AUTH_LOGIN_PASSWORD_MIN_CHARS: number = 0
export const AUTH_LOGIN_PASSWORD_MAX_CHARS: number = 72

// ---

export const AUTH_REGISTER_USERNAME_MIN_CHARS: number = 3
export const AUTH_REGISTER_USERNAME_MAX_CHARS: number = 255

export const AUTH_REGISTER_PASSWORD_MIN_CHARS: number = 8
export const AUTH_REGISTER_PASSWORD_MAX_CHARS: number = 72

export const AUTH_REGISTER_DISPLAY_NAME_MIN_CHARS: number = 0
export const AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS: number = 255
