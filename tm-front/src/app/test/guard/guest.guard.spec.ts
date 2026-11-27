import { TestBed } from '@angular/core/testing';
import {ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree} from '@angular/router';

import { guestGuard } from '../../guard/guest.guard';
import {AuthService} from "../../service/auth.service";

describe('guestGuard', () => {
  const executeGuard = () =>
    TestBed.runInInjectionContext(() => guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  let authServiceMock

  beforeEach(() => {
    authServiceMock = jest.mock('../../service/auth.service')

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authServiceMock }
      ]
    });


  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  describe("user not authenticated", () => {
    beforeEach(() => {
      authServiceMock.isAuth = jest.fn(() => false)
      //authServiceSpy.mockReturnValue(false)
    })

    it('should return true', () => {
      expect(executeGuard()).toBe(true)
    });
  })

  describe("user is authenticated", () => {
    beforeEach(() => {
      authServiceSpy.mockReturnValue(true)
    })

    it('should return a new Url tree that points to /task', () => {
      const result = executeGuard()

      expect(result).toBeInstanceOf(UrlTree)
      expect((result as UrlTree).fragment).toBe('/task')
    });
  })
});
