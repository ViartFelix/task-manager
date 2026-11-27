import { TestBed } from '@angular/core/testing';
import {authenticatedGuard} from "../../guard/authenticated.guard";
import {ActivatedRouteSnapshot, Router, RouterStateSnapshot} from "@angular/router";
import {AuthService} from "../../service/auth.service";

describe('authenticatedGuard', () => {
  const executeGuard = () =>
      TestBed.runInInjectionContext(() => authenticatedGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  let authService: AuthService
  let authServiceSpy: jest.SpyInstance<boolean, []>

  let router: Router

  beforeEach(() => {
    TestBed.configureTestingModule({});

    authService = TestBed.inject(AuthService)
    authServiceSpy = jest.spyOn(authService, 'isAuth')

    router = TestBed.inject(Router)
  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  describe("user not authenticated", () => {
    beforeEach(() => {
      authServiceSpy.mockReturnValue(false)
    })

    it('should return true', () => {

    });
  })
});
