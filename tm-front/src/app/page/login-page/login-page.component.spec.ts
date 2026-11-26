import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginPageComponent } from './login-page.component';
import {TestProviders} from "../../test/test-providers";
import {LoginFormComponent, LoginFormOutputPayload} from "../../component/auth/login-form/login-form.component";
import {
  AUTH_SERVICE_RETURNED_LOGIN_DATA, LOGIN_FORM_MOCK_SUBMITTED_DATA,
  LOGIN_FORM_OUTPUT_CASES,
  MockedLoginFormComponent
} from "./login-page.component.mocks";
import {AuthService} from "../../service/auth.service";
import {Router} from "@angular/router";
import {NEVER, Observable, of, throwError} from "rxjs";
import {LoginRequest, LoginResponse} from "../../core/model/auth";
import {By} from "@angular/platform-browser";

describe('LoginPageComponent', () => {
  let component: LoginPageComponent;
  let fixture: ComponentFixture<LoginPageComponent>;

  let service: AuthService;
  let router: Router;

  // -----

  const getMockedLoginForm = (): MockedLoginFormComponent =>
    fixture.debugElement.query(By.directive(MockedLoginFormComponent)).componentInstance

  const submitDataFromLoginFormMock = (data: LoginFormOutputPayload): void => {
    getMockedLoginForm().loginSubmit.emit(data)
  }

  // -----

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPageComponent, MockedLoginFormComponent],
      providers: [...TestProviders]
    })
    .overrideComponent(LoginPageComponent, {
      remove: { imports: [LoginFormComponent] },
      add: { imports: [MockedLoginFormComponent] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoginPageComponent);
    component = fixture.componentInstance;

    service = TestBed.inject(AuthService)
    router = TestBed.inject(Router)

  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe("login form", () => {
    describe("submits", () => {
      let routerSpy: jest.SpyInstance;
      let serviceSpy: jest.SpyInstance<Observable<LoginResponse>, [LoginRequest]>

      beforeEach(() => {
        routerSpy = jest.spyOn(router, 'navigate')
        serviceSpy = jest.spyOn(service, 'login')
      })

      describe("when login is successful", () => {
        it.each(LOGIN_FORM_OUTPUT_CASES)('should pass the correct form data to the service ($caseName)', ({ data }) => {
          serviceSpy.mockReturnValue(NEVER)
          fixture.detectChanges()

          submitDataFromLoginFormMock(data)

          expect(serviceSpy).toHaveBeenCalledTimes(1)
          expect(serviceSpy).toHaveBeenCalledWith(data)
        });

        it('should navigate to the /task page upon successful login', () => {
          serviceSpy.mockReturnValue(of(AUTH_SERVICE_RETURNED_LOGIN_DATA))
          fixture.detectChanges()

          // do not display the error in the test console
          const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {})

          submitDataFromLoginFormMock(LOGIN_FORM_MOCK_SUBMITTED_DATA)

          consoleSpy.mockRestore()

          expect(routerSpy).toHaveBeenCalledTimes(1)
          expect(routerSpy).toHaveBeenCalledWith(['task'])
        });

        it('should not navigate to any route when the login failed', () => {
          serviceSpy.mockReturnValue(throwError(() => new Error('Failed to log in.')))
          fixture.detectChanges()

          // do not display the error in the test console
          const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

          submitDataFromLoginFormMock(LOGIN_FORM_MOCK_SUBMITTED_DATA)

          consoleSpy.mockRestore()

          expect(serviceSpy).toHaveBeenCalled()
          expect(routerSpy).not.toHaveBeenCalled()
        });
      })
    })
  })


});
