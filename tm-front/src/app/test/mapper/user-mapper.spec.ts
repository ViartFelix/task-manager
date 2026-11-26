import UserMapper from "../../core/mapper/entity/user-mapper";
import {SingleRawUser, User} from "../../core/model/user";
import {
  NoDisplayNameAuthUser,
  NoDisplayNameAuthUserEntity,
  NormalAuthUser,
  NormalAuthUserEntity
} from "../mock/model/user.mocks";

/**
 * @see UserMapper
 */
describe('User Mapper', () => {
  let mapper: UserMapper;

  beforeEach(() => {
    // Stateless class without dependencies: no need for the TestBed.
    mapper = new UserMapper()
  })

  describe('toUser (raw -> entity)', () => {
    it('should keep every value when nothing is null', () => {
      expect(mapper.toUser(NormalAuthUser)).toEqual(NormalAuthUserEntity)
    });

    it('should convert a null display name to undefined', () => {
      const result: User = mapper.toUser(NoDisplayNameAuthUser)

      expect(result).toEqual(NoDisplayNameAuthUserEntity)
      expect(result.displayName).toBeUndefined()
    });

    it('should keep an empty display name as-is (only null is converted)', () => {
      const raw: SingleRawUser = {...NormalAuthUser, displayName: ''}

      expect(mapper.toUser(raw).displayName).toBe('')
    });

    it('should not modify the given raw user, and return a new object', () => {
      const raw: SingleRawUser = {...NoDisplayNameAuthUser}

      const result: User = mapper.toUser(raw)

      expect(raw).toEqual(NoDisplayNameAuthUser)
      expect(raw.displayName).toBeNull()
      expect(result).not.toBe(raw)
    });
  })

  describe('toRawUser (entity -> raw)', () => {
    it('should keep every value when nothing is undefined', () => {
      expect(mapper.toRawUser(NormalAuthUserEntity)).toEqual(NormalAuthUser)
    });

    it('should convert an absent display name to null', () => {
      const result: SingleRawUser = mapper.toRawUser(NoDisplayNameAuthUserEntity)

      expect(result).toEqual(NoDisplayNameAuthUser)
      expect(result.displayName).toBeNull()
    });

    it('should not modify the given user, and return a new object', () => {
      const user: User = {...NoDisplayNameAuthUserEntity}

      const result: SingleRawUser = mapper.toRawUser(user)

      expect(user).toEqual(NoDisplayNameAuthUserEntity)
      expect(result).not.toBe(user)
    });
  })

  describe('round trip', () => {
    it.each([
      {caseName: 'with a display name', raw: NormalAuthUser},
      {caseName: 'without a display name', raw: NoDisplayNameAuthUser},
    ])('should give back the same raw user after toUser then toRawUser ($caseName)', ({raw}) => {
      // toStrictEqual: also checks that no key became undefined instead of null.
      expect(mapper.toRawUser(mapper.toUser(raw))).toStrictEqual(raw)
    });
  })
})
