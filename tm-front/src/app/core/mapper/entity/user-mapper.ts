import {Injectable} from "@angular/core";
import {SingleRawUser, User, WhoAmIResponse} from "../../model/user";
import {nullIfUndefined, undefinedIfNull} from "../../util/type-utils";

@Injectable({
  providedIn: 'root'
})
export default class UserMapper {

  public toUser(user: SingleRawUser | WhoAmIResponse): User {
    return {
      ...user,
      displayName: undefinedIfNull(user.displayName)
    }
  }

  public toRawUser(user: User): SingleRawUser {
    return {
      ...user,
      displayName: nullIfUndefined(user.displayName)
    }
  }

}
