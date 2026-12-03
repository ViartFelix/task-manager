import { ComponentFixture, TestBed } from '@angular/core/testing';

import {LoginFormComponent, LoginFormOutputPayload} from './login-form.component';
import {
  LOGIN_FORM_CASES,
  LOGIN_FORM_FIELD_NAMES,
  LOGIN_FORM_INVALID_CASES,
  LOGIN_FORM_VALID_CASES, LoginFormFields, TEST_ID_KEY_NAME_DICT
} from "./login-form.component.mocks";
import {FormControl} from "@angular/forms";
import {typeInto} from "../../../test/helper/dom-helpers";
import {AUTH_LOGIN_PASSWORD_MAX_CHARS} from "../../../core/model/auth";

describe('LoginFormComponent', () => {
  let component: LoginFormComponent;
  let fixture: ComponentFixture<LoginFormComponent>;
  let loginSubmitSpy: jest.Mock<void, [LoginFormOutputPayload]>

  // -----

  const getRoot = (): HTMLElement => fixture.nativeElement

  const getByTestId = <T extends HTMLElement>(testId: string): T =>
    getRoot().querySelector<T>(`[data-testid="${testId}"]`)!

  const submit = (): void => {
    getByTestId<HTMLButtonElement>('form-submit-button').click()
    fixture.detectChanges()
  }

  const clickShowPasswordButton = (): void => {
    getByTestId<HTMLButtonElement>('input-password-display-button').click()
    fixture.detectChanges()
  }

  /**
   * Types into the fields in the HTML
   */
  const typeIntoTheForm = (initial: Record<keyof LoginFormFields, string | null>): void => {
    Object.entries(initial).forEach(([field, value]) => {
      typeInto(
        getRoot(),
        TEST_ID_KEY_NAME_DICT[field as keyof LoginFormFields],
        value ?? '',
        "input"
      )
    })
  }

  // -----

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoginFormComponent);
    component = fixture.componentInstance;

    loginSubmitSpy = jest.fn()
    component.loginSubmit.subscribe(loginSubmitSpy)

    fixture.detectChanges();
  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('validation', () => {
    it('should not make the form invalid when the component mounted', () => {
      expect(component.loginForm.errors).toBeNull()
    });

    describe.each(LOGIN_FORM_FIELD_NAMES)("%s field", (field) => {
      const setFieldValue = (value: unknown): FormControl => {
        const control = component.loginForm.controls[field] as FormControl

        control.setValue(value)

        return control
      }

      it.each(LOGIN_FORM_INVALID_CASES[field])('should be invalid $case', ({ value, error }) => {
        expect(setFieldValue(value).hasError(error)).toBe(true)
      })

      it.each(LOGIN_FORM_VALID_CASES[field])('should be valid $case', ({ value }) => {
        expect(setFieldValue(value).errors).toBeNull()
      })
    })
  })

  describe("output", () => {
    it.each(LOGIN_FORM_CASES)('should match the output with $name', ({ initial, expected }) => {
      typeIntoTheForm(initial)
      fixture.detectChanges()

      submit()

      expect(loginSubmitSpy).toHaveBeenCalledTimes(1)
      expect(loginSubmitSpy).toHaveBeenCalledWith(expected.output)
    })
  })

  describe('rendering', () => {
    it('should not display any error when the component has just been mounted', () => {
      expect(getByTestId('input-username-error-display').textContent).toBe('')
      expect(getByTestId('input-password-error-display').textContent).toBe('')
    });

    describe('username field', () => {
      it('should have a "username" autocomplete attribute', () => {
        expect(getByTestId<HTMLInputElement>('input-username-target').autocomplete).toBe('username')
      });
    })

    describe("password field", () => {
      it('should have a "current-password" autocomplete attribute', () => {
        expect(getByTestId<HTMLInputElement>('input-password-target').autocomplete).toBe('current-password')
      });

      it('should have a "password" field type when the component mounts', () => {
        expect(getByTestId<HTMLInputElement>('input-password-target').type).toBe('password')
      });

      it('should not submit the form when clicking on the "show password" button', () => {
        typeIntoTheForm({
          username: 'abc',
          password: 'def'
        })

        clickShowPasswordButton()

        expect(component.loginForm.touched).toBe(false)
        expect(loginSubmitSpy).not.toHaveBeenCalled()
      });

      it('should update the displayed text accordingly inside the button', () => {
        expect(getByTestId<HTMLButtonElement>('input-password-display-button').textContent!.trim())
          .toBe('See password')

        clickShowPasswordButton()

        expect(getByTestId<HTMLButtonElement>('input-password-display-button').textContent!.trim())
          .toBe('Hide password')

        clickShowPasswordButton()
        clickShowPasswordButton()
        clickShowPasswordButton()

        expect(getByTestId<HTMLButtonElement>('input-password-display-button').textContent!.trim())
          .toBe('See password')
      });

      it('should update the field type accordingly', () => {
        expect(getByTestId<HTMLInputElement>('input-password-target').type).toBe('password')

        clickShowPasswordButton()

        expect(getByTestId<HTMLInputElement>('input-password-target').type).toBe('text')

        clickShowPasswordButton()

        expect(getByTestId<HTMLInputElement>('input-password-target').type).toBe('password')
      });
    })
  })

  describe("submission", () => {
    describe('when the form is not valid', () => {
      it('should not emit any output event', () => {
        typeIntoTheForm({
          username: '',
          password: 'abcde'
        })
        fixture.detectChanges()

        submit()

        expect(loginSubmitSpy).not.toHaveBeenCalled()
      });

      it('should display the error messages into the DOM', () => {
        typeIntoTheForm({
          username: ' '.repeat(15),
          password: 'a'.repeat(9999)
        })
        fixture.detectChanges()

        submit()

        expect(getByTestId('input-username-error-display').textContent).toBe('This field must not be empty.')
        expect(getByTestId('input-password-error-display').textContent).toBe(`This field must contain at most ${AUTH_LOGIN_PASSWORD_MAX_CHARS} characters.`)
      });
    })
  })
});
