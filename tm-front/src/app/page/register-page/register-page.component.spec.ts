import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterPageComponent } from './register-page.component';
import {TestProviders} from "../../test/test-providers";
import {
  RegisterFormComponent,
  RegisterFormOutputPayload
} from "../../component/auth/register-form/register-form.component";
import {
  AUTH_SERVICE_RETURNED_REGISTER_DATA,
  MockedRegisterFormComponent,
  REGISTER_FORM_MOCK_SUBMITTED_DATA,
  REGISTER_FORM_OUTPUT_CASES
} from "./register-page.component.mocks";
import {AuthService} from "../../service/auth.service";
import {Router} from "@angular/router";
import {NEVER, Observable, of, throwError} from "rxjs";
import {RegisterRequest, RegisterResponse} from "../../core/model/auth";
import {By} from "@angular/platform-browser";
import {HttpErrorResponse} from "@angular/common/http";

describe('RegisterPageComponent', () => {
  let component: RegisterPageComponent;
  let fixture: ComponentFixture<RegisterPageComponent>;

  let service: AuthService;
  let router: Router;

  // -----

  const getMockedRegisterForm = (): MockedRegisterFormComponent =>
    fixture.debugElement.query(By.directive(MockedRegisterFormComponent)).componentInstance

  const submitDataFromRegisterFormMock = (data: RegisterFormOutputPayload): void => {
    getMockedRegisterForm().registerSubmit.emit(data)
  }

  // -----

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterPageComponent, MockedRegisterFormComponent],
      providers: [...TestProviders]
    })
    .overrideComponent(RegisterPageComponent, {
      remove: { imports: [RegisterFormComponent] },
      add: { imports: [MockedRegisterFormComponent] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegisterPageComponent);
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

  describe("register form", () => {
    describe("submits", () => {
      let routerSpy: jest.SpyInstance;
      let serviceSpy: jest.SpyInstance<Observable<RegisterResponse>, [RegisterRequest]>

      beforeEach(() => {
        // mockResolvedValue: else the real navigation runs, and fails (no route in provideRouter([]))
        routerSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true)
        serviceSpy = jest.spyOn(service, 'register')

        // do not display the component logs in the test console
        jest.spyOn(console, 'log').mockImplementation(() => {})
        jest.spyOn(console, 'error').mockImplementation(() => {})
      })

      it.each(REGISTER_FORM_OUTPUT_CASES)('should pass the correct form data to the service ($caseName)', ({ data }) => {
        serviceSpy.mockReturnValue(NEVER)
        fixture.detectChanges()

        submitDataFromRegisterFormMock(data)

        expect(serviceSpy).toHaveBeenCalledTimes(1)
        // toStrictEqual: an absent display name must not be sent as an "undefined" key
        expect(serviceSpy.mock.calls[0][0]).toStrictEqual(data)
      });

      it('should not navigate before the server answered', () => {
        serviceSpy.mockReturnValue(NEVER)
        fixture.detectChanges()

        submitDataFromRegisterFormMock(REGISTER_FORM_MOCK_SUBMITTED_DATA)

        expect(routerSpy).not.toHaveBeenCalled()
      });

      describe("when register is successful", () => {
        it('should navigate to the /login page', () => {
          serviceSpy.mockReturnValue(of(AUTH_SERVICE_RETURNED_REGISTER_DATA))
          fixture.detectChanges()

          submitDataFromRegisterFormMock(REGISTER_FORM_MOCK_SUBMITTED_DATA)

          expect(routerSpy).toHaveBeenCalledTimes(1)
          expect(routerSpy).toHaveBeenCalledWith(['login'])
        });
      })

      describe("when register failed", () => {
        it.each([
          { caseName: 'Bad request', code: 400 },
          { caseName: 'Conflict (username already taken)', code: 409 },
          { caseName: 'Server error', code: 500 },
        ])('should not navigate to any route ($code $caseName)', ({ code }) => {
          serviceSpy.mockReturnValue(throwError(() => new HttpErrorResponse({ status: code })))
          fixture.detectChanges()

          submitDataFromRegisterFormMock(REGISTER_FORM_MOCK_SUBMITTED_DATA)

          expect(serviceSpy).toHaveBeenCalledTimes(1)
          expect(routerSpy).not.toHaveBeenCalled()
        });
      })
    })
  })
});
