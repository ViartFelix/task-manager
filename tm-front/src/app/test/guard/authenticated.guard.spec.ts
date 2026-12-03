import { TestBed } from '@angular/core/testing';
import {authenticatedGuard} from "../../guard/authenticated.guard";
import {ActivatedRouteSnapshot, Router, RouterStateSnapshot} from "@angular/router";
import {AuthService} from "../../service/auth.service";
import {TestProviders} from "../test-providers";

describe('authenticatedGuard', () => {
  const executeGuard = () =>
      TestBed.runInInjectionContext(() => authenticatedGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  let authService: AuthService;
  let serviceSpy: jest.SpyInstance<boolean, []>;

  let router: Router;
  let routerSpy: jest.SpyInstance

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...TestProviders
      ]
    })

    authService = TestBed.inject(AuthService)
    serviceSpy = jest.spyOn(authService, 'isAuth')

    router = TestBed.inject(Router)
    routerSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true)

    // Silences the guard's warning in the test output.
    jest.spyOn(console, 'warn').mockImplementation(() => {})
  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  describe("user is authenticated", () => {
    beforeEach(() => {
      serviceSpy.mockReturnValue(true)
    })

    it('should return true', () => {
      expect(executeGuard()).toBe(true)
    });

    it('should not redirect to anything', () => {
      expect(routerSpy).not.toHaveBeenCalled()
    });
  })

  describe("user is authenticated", () => {
    beforeEach(() => {
      serviceSpy.mockReturnValue(false)
    })

    it('should return false', () => {
      expect(executeGuard()).toBe(false)
    });

    it('should redirect to /login the user', () => {
      executeGuard()

      expect(routerSpy).toHaveBeenCalledTimes(1)
      expect(routerSpy).toHaveBeenCalledWith(['login'])
    });
  })
});
