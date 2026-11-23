import {Nullable} from "../type/util";

// One User.
export interface SingleRawUser {
  username: string;
  displayName: Nullable<string>;
  id: number;
}

export interface WhoAmIResponse extends SingleRawUser {}
