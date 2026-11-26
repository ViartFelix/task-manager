import {SingleRawUser, User} from "../../../core/model/user";

/** Server-side (raw) user, with a display name. */
export const NormalAuthUser: SingleRawUser = {
  id: 1,
  username: 'john_user',
  displayName: 'John User'
}

/**
 * NormalAuthUser once mapped to an entity.
 * Written by hand (not computed with the mapper) so the tests really check the mapping.
 * @see NormalAuthUser
 */
export const NormalAuthUserEntity: User = {
  id: 1,
  username: 'john_user',
  displayName: 'John User'
}

/** Server-side (raw) user who never set a display name: the API sends null. */
export const NoDisplayNameAuthUser: SingleRawUser = {
  id: 2,
  username: 'jane_user',
  displayName: null
}

/**
 * NoDisplayNameAuthUser once mapped to an entity: the display name is absent.
 * @see NoDisplayNameAuthUser
 */
export const NoDisplayNameAuthUserEntity: User = {
  id: 2,
  username: 'jane_user',
}
