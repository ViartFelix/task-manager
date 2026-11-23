import {SingleRawUser} from "./user";
import {Nullable} from "../type/util";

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
  displayName: Nullable<string>;
}

export interface RegisterResponse extends SingleRawUser {}

// ---

export interface WhoAmIResponse extends SingleRawUser {}
