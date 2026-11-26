import {Nullable} from "../type/util";

/** User entity */
export interface User {
  id: number;
  username: string;
  displayName?: string;
}

/** What properties from the User interface is nullable / undefined ? */
type NullableUserKeys = 'displayName'

/** Server response for a User */
export interface SingleRawUser extends Omit<User, NullableUserKeys> {
  displayName: Nullable<string>;
}

export interface WhoAmIResponse extends SingleRawUser {}
