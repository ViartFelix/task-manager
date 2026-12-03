import { ComponentFixture, TestBed } from '@angular/core/testing';

import {RegisterFormComponent, RegisterFormOutputPayload} from './register-form.component';
import {typeInto} from "../../../test/helper/dom-helpers";
import {
  PASSWORD_TOGGLE_CASES,
  REGISTER_FORM_CASES,
  REGISTER_FORM_FIELD_NAMES, REGISTER_FORM_INVALID_CASES, REGISTER_FORM_INVALID_FORMS, REGISTER_FORM_VALID_CASES,
  REGISTER_FORM_VALID_FIELDS,
  RegisterFormFields, TEST_ID_FIELDS_ERRORS_DICT,
  TEST_ID_KEY_NAME_DICT
} from "./register-form.component.mocks";
import {FormControl} from "@angular/forms";
import {PasswordVisibilityFieldType} from "../../../core/type/forms";
import {
  AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS,
  AUTH_REGISTER_PASSWORD_MIN_CHARS
} from "../../../core/model/auth";

describe('RegisterFormComponent', () => {
  let component: RegisterFormComponent;
  let fixture: ComponentFixture<RegisterFormComponent>;
  let registerSubmitSpy: jest.Mock<void, [RegisterFormOutputPayload]>

  // -----

  const getRoot = (): HTMLElement => fixture.nativeElement

  const getByTestId = <T extends HTMLElement>(testId: string): T =>
    getRoot().querySelector<T>(`[data-testid="${testId}"]`)!

  const submit = (): void => {
    getByTestId<HTMLButtonElement>('form-submit-button').click()
    fixture.detectChanges()
  }

  /**
   * Clicks on the "see password" button, then renders.
   * @param times Number of clicks.
   */
  const clickShowPasswordButton = (times: number = 1): void => {
    for (let i = 0; i < times; i++) {
      getByTestId<HTMLButtonElement>('input-password-display-button').click()
    }
    fixture.detectChanges()
  }

  /**
   * Types into the fields in the HTML.
   * A null value can't be typed (the DOM turns `input.value = null` into ''),
   * so it is set directly on the control, like a programmatic reset would do.
   */
  const typeIntoTheForm = (initial: Record<keyof RegisterFormFields, string | null>): void => {
    (Object.entries(initial) as [keyof RegisterFormFields, string | null][]).forEach(([field, value]) => {
      if (null === value) {
        component.registerForm.controls[field].setValue(null)
        return
      }

      typeInto(getRoot(), TEST_ID_KEY_NAME_DICT[field], value, "input")
    })

    fixture.detectChanges()
  }

  // -----

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegisterFormComponent);
    component = fixture.componentInstance;

    registerSubmitSpy = jest.fn()
    component.registerSubmit.subscribe(registerSubmitSpy)

    fixture.detectChanges();
  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe("validation", () => {
    describe.each(REGISTER_FORM_FIELD_NAMES)("%s field", (field) => {
      const setFieldValue = (value: unknown): FormControl => {
        const control = component.registerForm.controls[field] as FormControl

        control.setValue(value)

        return control
      }

      it.each(REGISTER_FORM_INVALID_CASES[field])('should be invalid $case', ({ value, error }) => {
        expect(setFieldValue(value).hasError(error)).toBe(true)
      })

      it.each(REGISTER_FORM_VALID_CASES[field])('should be valid $case', ({ value }) => {
        expect(setFieldValue(value).errors).toBeNull()
      })
    })
  })

  describe("rendering", () => {
    describe("see password button", () => {
      const getPasswordButtonTextContent = (): string => {
        return getByTestId('input-password-display-button').textContent!.toLowerCase()
      }

      const getPasswordFieldType = (): PasswordVisibilityFieldType =>
        getByTestId<HTMLInputElement>('input-password-target').type as PasswordVisibilityFieldType

      beforeEach(() => {
        // make the form valid
        typeIntoTheForm(REGISTER_FORM_VALID_FIELDS)
      })

      it('should render a button with a see password text when the component is mounted', () => {
        const button = getByTestId('input-password-display-button')

        expect(button.nodeName).toBe('BUTTON')
        expect(getPasswordButtonTextContent()).toContain('see password')
      });

      it.each(PASSWORD_TOGGLE_CASES)('should display "$buttonText" in the button after $clicks click(s)', ({ clicks, buttonText }) => {
        clickShowPasswordButton(clicks)

        expect(getPasswordButtonTextContent()).toContain(buttonText)
      });

      it('should set the password field the "password" type when the component mounts', () => {
        expect(getPasswordFieldType()).toBe('password')
      });

      it.each(PASSWORD_TOGGLE_CASES)('should set the password field type to "$fieldType" after $clicks click(s)', ({ clicks, fieldType }) => {
        clickShowPasswordButton(clicks)

        expect(getPasswordFieldType()).toBe(fieldType)
      });

      it('should not submit the (valid) form in any of its states: it acts as a "normal" button', () => {
        // "see password" state
        clickShowPasswordButton()

        expect(registerSubmitSpy).not.toHaveBeenCalled()

        // "hide password" state
        clickShowPasswordButton()

        expect(registerSubmitSpy).not.toHaveBeenCalled()
      });
    })

    describe("errors", () => {
      it('should not display any error when the component has just been mounted', () => {
        Object.values(TEST_ID_FIELDS_ERRORS_DICT).forEach((errorTestId) => {
          expect(getByTestId(errorTestId).textContent).toBe('')
        })
      });

      it('should display the errors related to the field when the form is submitted with errors', () => {
        typeIntoTheForm({
          username: ' '.repeat(32),
          // not empty: an empty value only triggers "required" (minLength ignores empty values)
          password: 'a'.repeat(AUTH_REGISTER_PASSWORD_MIN_CHARS - 1),
          displayName: 'a'.repeat(999)
        })

        submit()

        expect(getByTestId(TEST_ID_FIELDS_ERRORS_DICT.username).textContent).toBe('This field must not be empty.')
        expect(getByTestId(TEST_ID_FIELDS_ERRORS_DICT.displayName).textContent).toBe(`This field must contain at most ${AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS} characters.`)
        expect(getByTestId(TEST_ID_FIELDS_ERRORS_DICT.password).textContent).toBe(`This field must contain at least ${AUTH_REGISTER_PASSWORD_MIN_CHARS} characters.`)
      });

      it('should display the errors only on fields that have errors', () => {
        typeIntoTheForm({
          username: ' '.repeat(16),
          // valid password
          password: REGISTER_FORM_VALID_FIELDS.password,
          displayName: 'b'.repeat(999)
        })

        submit()

        expect(getByTestId(TEST_ID_FIELDS_ERRORS_DICT.username).textContent).toBe(`This field must not be empty.`)
        expect(getByTestId(TEST_ID_FIELDS_ERRORS_DICT.displayName).textContent).toBe(`This field must contain at most ${AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS} characters.`)

        // no errors to the password since it's valid
        expect(getByTestId(TEST_ID_FIELDS_ERRORS_DICT.password).textContent).toBe('')
      });
    })
  })

  describe("submission", () => {
    describe("when the form is not valid", () => {
      it.each(REGISTER_FORM_INVALID_FORMS)('should not emit any output event ($name)', ({ initial }) => {
        typeIntoTheForm(initial)

        submit()

        expect(registerSubmitSpy).not.toHaveBeenCalled()
      });

      it('should mark all inputs as touched', () => {
        // invalid case
        typeIntoTheForm({
          ...REGISTER_FORM_VALID_FIELDS,
          username: ''
        })
        REGISTER_FORM_FIELD_NAMES.forEach((field) => {
          expect(component.registerForm.controls[field].touched).toBe(false)
        })

        submit()

        // every control, not only the invalid one (form.touched is true as soon as ONE control is)
        REGISTER_FORM_FIELD_NAMES.forEach((field) => {
          expect(component.registerForm.controls[field].touched).toBe(true)
        })
      });
    })

    describe("when the form is valid", () => {
      it.each(REGISTER_FORM_CASES)('should emit the correct data ($name)', ({ initial, expected }) => {
        typeIntoTheForm(initial)

        submit()

        expect(registerSubmitSpy).toHaveBeenCalledTimes(1)
        expect(registerSubmitSpy).toHaveBeenCalledWith(expected.output)
      });
    })
  })
});
