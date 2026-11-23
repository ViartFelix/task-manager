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

export interface WhoAmIResponse extends SingleRawUser {}
