import {WhoAmIResponse} from "../../../core/model/user";

export const WhoAmINormalUserResponse: WhoAmIResponse = {
  id: 1,
  username: 'normal_user',
  displayName: 'John User',
}

export const WhoAmIWithoutOptionalFieldsResponse: WhoAmIResponse = {
  id: 2,
  username: 'john_username',
  displayName: null
}
