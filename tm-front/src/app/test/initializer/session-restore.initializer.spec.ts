import {AuthTokenService} from "../../service/auth-token.service";
import {UserService} from "../../service/user.service";
import {AuthService} from "../../service/auth.service";
import UserMapper from "../../core/mapper/entity/user-mapper";
import {Observable, of, throwError} from "rxjs";
import {
  initializeSessionRestore,
  provideAppSessionRestoreInitializer
} from "../../initializer/session-restore.initializer";
import {SpyInstance} from "../type/utils";
import {TestBed} from "@angular/core/testing";
import {TestProviders} from "../test-providers";
import {WhoAmINormalUserResponse} from "../mock/http/user-requests-responses.mocks";
import {NormalAuthUserEntity} from "../mock/model/user.mocks";
import {HttpErrorResponse} from "@angular/common/http";
import {subscribeWithSpies} from "../helper/rxjs-helper";
import {APP_INITIALIZER, ConstructorProvider, FactorySansProvider} from "@angular/core";

describe("Session Restore App Initializer", () => {
  let authTokenService: AuthTokenService;
  let userService: UserService;
  let authService: AuthService;
  let userMapper: UserMapper;

  let whoAmISpy: SpyInstance<UserService["whoAmI"]>
  let toUserSpy: SpyInstance<UserMapper['toUser']>
  let restoreUserSpy: SpyInstance<AuthService['restoreUserSession']>
  let logoutSpy: SpyInstance<AuthService["logout"]>
  let hasTokenSpy: SpyInstance<AuthTokenService['hasToken']>

  let syncLocalStorageSpy: SpyInstance<AuthTokenService["syncLocalStorageTokenValidity"]>

  // -----

  function executeInitializer(): Observable<unknown> {
    return initializeSessionRestore(authTokenService, userService, authService, userMapper)()
  }

  // -----

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...TestProviders
      ]
    })

    authTokenService = TestBed.inject(AuthTokenService)
    userService = TestBed.inject(UserService)
    authService = TestBed.inject(AuthService)
    userMapper = TestBed.inject(UserMapper)

    syncLocalStorageSpy = jest
      .spyOn(authTokenService, "syncLocalStorageTokenValidity")
      .mockImplementation((): void => {})

    whoAmISpy = jest.spyOn(userService, 'whoAmI')
    toUserSpy = jest.spyOn(userMapper, 'toUser')
    restoreUserSpy = jest.spyOn(authService, 'restoreUserSession')
    logoutSpy = jest.spyOn(authService, 'logout')
    hasTokenSpy = jest.spyOn(authTokenService, 'hasToken')

    // disable logs in the tests
    jest.spyOn(console, 'log').mockImplementation(() => {})
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe("no token", () => {
    beforeEach(() => {
      hasTokenSpy.mockReturnValue(false)
    })

    it('should call the "syncLocalStorageTokenValidity" method', () => {
      executeInitializer().subscribe()

      expect(syncLocalStorageSpy).toHaveBeenCalledTimes(1)
    })

    it('should not call the whoAmI, toUser and restoreUser methods of the services', () => {
      executeInitializer().subscribe()

      expect(whoAmISpy).not.toHaveBeenCalled()
      expect(toUserSpy).not.toHaveBeenCalled()
      expect(restoreUserSpy).not.toHaveBeenCalled()
      expect(logoutSpy).not.toHaveBeenCalled()
    });

    it('should return an empty observable', () => {
      const monitor = subscribeWithSpies(executeInitializer())

      // No value emitted, no error propagated, and the observable completes:
      // this is exactly the behaviour of EMPTY.
      expect(monitor.next).not.toHaveBeenCalled()
      expect(monitor.error).not.toHaveBeenCalled()
      expect(monitor.complete).toHaveBeenCalledTimes(1)
    });
  })

  describe("has token", () => {
    beforeEach(() => {
      hasTokenSpy.mockReturnValue(true)
    })

    it('should call the "syncLocalStorageTokenValidity" method', () => {
      executeInitializer().subscribe()

      expect(syncLocalStorageSpy).toHaveBeenCalledTimes(1)
    })

    describe('when "whoAmI" method call succeeds', () => {
      beforeEach(() => {
        whoAmISpy.mockReturnValue(of(WhoAmINormalUserResponse))
        toUserSpy.mockReturnValue(NormalAuthUserEntity)
        restoreUserSpy.mockImplementation((): void => {})
      })

      it('should call the whoAmI method from the user service', () => {
        executeInitializer().subscribe()

        expect(whoAmISpy).toHaveBeenCalledTimes(1)
        expect(whoAmISpy).toHaveBeenCalledWith()
      });

      it('should call the userMapper with the given raw user', () => {
        executeInitializer().subscribe()

        expect(toUserSpy).toHaveBeenCalledTimes(1)
        expect(toUserSpy).toHaveBeenCalledWith(WhoAmINormalUserResponse)
      });

      it('should call the "restoreUserSession" method of the authService with the mocked user entity', () => {
        executeInitializer().subscribe()

        expect(restoreUserSpy).toHaveBeenCalledTimes(1)
        expect(restoreUserSpy).toHaveBeenCalledWith(NormalAuthUserEntity)
      });

      it('should not call logout when there are no errors', () => {
        executeInitializer().subscribe()

        expect(logoutSpy).not.toHaveBeenCalled()
      });

      it('should return a completed observable', () => {
        const monitor = subscribeWithSpies(executeInitializer())

        expect(monitor.complete).toHaveBeenCalledTimes(1)
        expect(monitor.error).not.toHaveBeenCalled()
        expect(monitor.next).toHaveBeenCalledTimes(1)
      });
    })

    describe("when an error occurs", () => {
      describe.each([
        { name: 'HTTP 401 response', error: new HttpErrorResponse({status: 401}) },
        { name: 'HTTP 500 response', error: new HttpErrorResponse({status: 500}) },
        { name: 'unknown non-HTTP error', error: new Error('Unknown error') },
      ])("for the 'whoAmI' method ($name)", ({ error }) => {
        beforeEach(() => {
          whoAmISpy.mockReturnValue(
            throwError(() => error)
          )

          logoutSpy.mockImplementation(() => {})

          // disable console errors
          jest.spyOn(console, 'error').mockImplementation(() => {})
        })

        it('should not call the mapper nor the session restoration method', () => {
          executeInitializer().subscribe()

          expect(toUserSpy).not.toHaveBeenCalled()
          expect(restoreUserSpy).not.toHaveBeenCalled()
        })

        it('should have called the logout service method', () => {
          executeInitializer().subscribe()

          expect(logoutSpy).toHaveBeenCalledTimes(1)
          expect(logoutSpy).toHaveBeenCalledWith()
        });

        it('should return an empty observable', () => {
          const monitor = subscribeWithSpies(executeInitializer())

          // No value emitted, no error propagated, and the observable completes:
          // this is exactly the behaviour of EMPTY.
          expect(monitor.next).not.toHaveBeenCalled()
          expect(monitor.error).not.toHaveBeenCalled()
          expect(monitor.complete).toHaveBeenCalledTimes(1)
        });
      })

      describe("in the 'tap' method", () => {
        beforeEach(() => {
          whoAmISpy.mockReturnValue(of(WhoAmINormalUserResponse))
          logoutSpy.mockImplementation(() => {})

          // disable console errors
          jest.spyOn(console, 'error').mockImplementation(() => {})
        })

        describe("when the mapper throws an error", () => {
          beforeEach(() => {
            toUserSpy.mockImplementation(() => {
              throw new Error('Mapping error')
            })
          })

          it('should not call the session restoration method', () => {
            executeInitializer().subscribe()

            expect(restoreUserSpy).not.toHaveBeenCalled()
          });

          it('should have called the logout service method', () => {
            executeInitializer().subscribe()

            expect(logoutSpy).toHaveBeenCalledTimes(1)
            expect(logoutSpy).toHaveBeenCalledWith()
          });

          it('should return an empty observable', () => {
            const monitor = subscribeWithSpies(executeInitializer())

            // The error thrown inside tap() is caught by catchError(), which switches to EMPTY.
            expect(monitor.next).not.toHaveBeenCalled()
            expect(monitor.error).not.toHaveBeenCalled()
            expect(monitor.complete).toHaveBeenCalledTimes(1)
          });
        })

        describe("when the session restoration throws an error", () => {
          beforeEach(() => {
            toUserSpy.mockReturnValue(NormalAuthUserEntity)
            restoreUserSpy.mockImplementation(() => {
              throw new Error('Restoration error')
            })
          })

          it('should have called the logout service method', () => {
            executeInitializer().subscribe()

            expect(logoutSpy).toHaveBeenCalledTimes(1)
            expect(logoutSpy).toHaveBeenCalledWith()
          });

          it('should return an empty observable', () => {
            const monitor = subscribeWithSpies(executeInitializer())

            // The error thrown inside tap() is caught by catchError(), which switches to EMPTY.
            expect(monitor.next).not.toHaveBeenCalled()
            expect(monitor.error).not.toHaveBeenCalled()
            expect(monitor.complete).toHaveBeenCalledTimes(1)
          });
        })
      })
    })
  })

  // tests the "provideAppSessionRestoreInitializer" method
  describe("provider method", () => {
    it('should have the correct dependencies', () => {
      const result = provideAppSessionRestoreInitializer()

      expect((result as ConstructorProvider).deps).toEqual([
        AuthTokenService,
        UserService,
        AuthService,
        UserMapper,
      ])
    });

    it('should be multi', () => {
      const result = provideAppSessionRestoreInitializer()

      expect((result as ConstructorProvider).multi).toBe(true)
    });

    it('should use the "initializeSessionRestore" method for the factory', () => {
      const result = provideAppSessionRestoreInitializer()
      expect((result as FactorySansProvider).useFactory).toBe(initializeSessionRestore)
    });

    it('should provide the APP_INITIALIZER', () => {
      const result = provideAppSessionRestoreInitializer()
      expect((result as ConstructorProvider).provide).toBe(APP_INITIALIZER)
    });
  })
})
