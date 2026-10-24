import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputErrorDisplayComponent } from './input-error-display.component';
import {TestProviders} from "../../../test/test-providers";
import {FormControl, FormGroup, Validators} from "@angular/forms";

jest.mock("../../../core/validator/validation-messages")

import { getValidationMessages } from "../../../core/validator/validation-messages";

describe('InputErrorDisplayComponent', () => {
  let component: InputErrorDisplayComponent;
  let fixture: ComponentFixture<InputErrorDisplayComponent>;

  /**
   * Returns the root in the DOM tree of the component.
   */
  const getHtmlRoot = (): HTMLUListElement | null =>
    fixture.nativeElement.querySelector('[data-testid="error-list"]')

  const getValidationMessagesRawStrings = (list: HTMLUListElement): string[] => {
    const allListItems: NodeListOf<HTMLLIElement> = list.querySelectorAll('[data-testid="error-list-item"]')

    return Array
      .from(allListItems)
      .map((li) => (li.textContent as string))
  }

  const VALIDATION_MESSAGES: string[] = [
    'i am a validation error !',
    'yepee?',
    'oh no, a form error !'
  ]

  beforeEach(async () => {
    // reset the mocked return values too, not only the calls
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [InputErrorDisplayComponent],
      providers: [...TestProviders],
    })
    .compileComponents();

    fixture = TestBed.createComponent(InputErrorDisplayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Methods', () => {
    describe('getFieldErrors', () => {
      it.each([
        { input: undefined },
        { input: null },
      ])('should return an empty array if the field is $input', ({ input }) => {
        expect(component.getFieldErrors(input)).toHaveLength(0);
      });

      it('should return an empty array if the field has no parent', () => {
        const field = new FormControl('', [
          Validators.required
        ])

        expect(field.parent).toBeNull()
        expect(field.invalid).toBe(true)

        expect(component.getFieldErrors(field)).toHaveLength(0);
      });

      it('should return an empty array if the form is pristine and untouched', () => {
        const field = new FormControl('', [
          Validators.required
        ])
        const group = new FormGroup({field: field})

        expect(group.invalid).toBe(true)
        expect(group.pristine).toBe(true)
        expect(group.untouched).toBe(true)

        expect(component.getFieldErrors(field)).toHaveLength(0);
      });

      it('should return an empty array if the field is valid but another field of the form is not', () => {
        const field = new FormControl('valid value')
        const otherField = new FormControl('', [
          Validators.required
        ])
        const group = new FormGroup({field: field, otherField: otherField})

        group.markAllAsTouched()

        expect(group.touched).toBe(true)
        expect(group.invalid).toBe(true)
        expect(field.valid).toBe(true)

        expect(component.getFieldErrors(field)).toHaveLength(0)
        expect(getValidationMessages).not.toHaveBeenCalled()
      });

      it('should return the messages if the form is touched and the field is invalid', () => {
        jest.mocked(getValidationMessages).mockReturnValue(VALIDATION_MESSAGES)

        const field = new FormControl('', [
          Validators.minLength(50)
        ])

        const group = new FormGroup({field: field})

        group.controls.field.setValue('aaa')
        group.markAllAsTouched()

        expect(group.touched).toBe(true)
        expect(group.dirty).toBe(false)
        expect(group.invalid).toBe(true)

        expect(component.getFieldErrors(field)).toEqual(VALIDATION_MESSAGES)
      });

      it('should return the messages if the form is dirty and the field is invalid', () => {
        jest.mocked(getValidationMessages).mockReturnValue(VALIDATION_MESSAGES)

        const field = new FormControl('', [
          Validators.minLength(50)
        ])

        const group = new FormGroup({field: field})

        group.controls.field.setValue('aaa')
        group.markAsDirty()

        expect(group.dirty).toBe(true)
        expect(group.touched).toBe(false)
        expect(group.invalid).toBe(true)

        expect(component.getFieldErrors(field)).toEqual(VALIDATION_MESSAGES)
      });

      it('should pass all the field errors to getValidationMessages', () => {
        jest.mocked(getValidationMessages).mockReturnValue(VALIDATION_MESSAGES)

        const field = new FormControl('', [
          Validators.minLength(50),
          Validators.pattern(/^[0-9]+$/)
        ])

        const group = new FormGroup({field: field})
        group.controls.field.setValue('aaa')
        group.markAllAsTouched()

        expect(group.touched).toBe(true)
        expect(field.errors).toHaveProperty('minlength')
        expect(field.errors).toHaveProperty('pattern')

        component.getFieldErrors(field)

        expect(getValidationMessages).toHaveBeenCalledTimes(1)
        expect(getValidationMessages).toHaveBeenCalledWith(field.errors)
      });
    })
  })

  describe("html", () => {
    it.each([
      { input: undefined, },
      { input: null, },
    ])(`should not display anything if no field is given (field is $input)`, ({ input }) => {
      fixture.componentRef.setInput('field', input)
      fixture.detectChanges()

      expect(getHtmlRoot()).toBeNull()
    });

    it('should not display anything while the form is untouched', () => {
      jest.mocked(getValidationMessages).mockReturnValue(VALIDATION_MESSAGES)

      const field = new FormControl('', [
        Validators.required
      ])
      const group = new FormGroup({field: field})

      fixture.componentRef.setInput('field', field)
      fixture.detectChanges()

      expect(group.invalid).toBe(true)
      expect(group.touched).toBe(false)
      expect(group.dirty).toBe(false)
      expect(getHtmlRoot()).toBeNull()
    });

    it('should not display anything if the field is valid', () => {
      jest.mocked(getValidationMessages).mockReturnValue(VALIDATION_MESSAGES)

      const field = new FormControl('valid value')
      const otherField = new FormControl('', [
        Validators.required
      ])
      const group = new FormGroup({field: field, otherField: otherField})
      group.markAllAsTouched()

      fixture.componentRef.setInput('field', field)
      fixture.detectChanges()

      expect(group.touched).toBe(true)
      expect(group.invalid).toBe(true)
      expect(field.valid).toBe(true)
      expect(getHtmlRoot()).toBeNull()
    });

    describe('list render', () => {
      let field: FormControl;
      let group: FormGroup;

      const validationMessages: string[] = [
        'there are not enough chars in this field !',
        'i am a second error !',
        'this is not a valid value for this field !',
        'do you want to get hacked ?'
      ]

      beforeEach(() => {
        jest.mocked(getValidationMessages).mockReturnValue(validationMessages)

        field = new FormControl('aa', [
          Validators.minLength(5)
        ])
        group = new FormGroup({field: field})
        group.markAllAsTouched()

        fixture.componentRef.setInput('field', field)
        fixture.detectChanges()
      })

      it('should display the error list once the form is touched', () => {
        group.markAsUntouched()
        fixture.detectChanges()

        expect(group.touched).toEqual(false)
        expect(group.dirty).toEqual(false)

        expect(getHtmlRoot()).toBeNull()

        group.markAllAsTouched()
        fixture.detectChanges()

        expect(group.touched).toEqual(true)
        expect(group.dirty).toEqual(false)

        const html: HTMLUListElement | null = getHtmlRoot()
        expect(html).not.toBeNull()

        expect(getValidationMessagesRawStrings(html as HTMLUListElement)[0])
          .toEqual('there are not enough chars in this field !')
      });

      it('should display one list item per error', () => {
        expect(group.touched).toBe(true)
        expect(group.valid).toBe(false)

        const html: HTMLUListElement | null = getHtmlRoot()
        expect(html).not.toBeNull()

        expect(html?.querySelectorAll('[data-testid="error-list-item"]'))
          .toHaveLength(4)
      });

      it('should display the error message text', () => {
        expect(group.touched).toBe(true)
        expect(group.valid).toBe(false)

        const html: HTMLUListElement | null = getHtmlRoot()
        expect(html).not.toBeNull()

        expect(getValidationMessagesRawStrings(html as HTMLUListElement))
          .toEqual(validationMessages)
      });

      it('should update the errors when the value changes', () => {
        expect(group.touched).toBe(true)
        expect(group.valid).toBe(false)

        const html: HTMLUListElement | null = getHtmlRoot()
        expect(html).not.toBeNull()

        expect(html?.querySelectorAll('[data-testid="error-list-item"]'))
          .toHaveLength(4)

        const otherValidationMessages: string[] = [
          'oh no, another error !',
          'i am a different error !'
        ]

        // change the validation messages
        jest.mocked(getValidationMessages).mockReturnValue(otherValidationMessages)

        // change the field value to trigger the mock call
        field.setValue('bb')
        fixture.detectChanges()

        const htmlAfterChange: HTMLUListElement | null = getHtmlRoot()
        expect(htmlAfterChange).not.toBeNull()

        expect(htmlAfterChange?.querySelectorAll('[data-testid="error-list-item"]'))
          .toHaveLength(2)

        expect(getValidationMessagesRawStrings(htmlAfterChange as HTMLUListElement))
          .toEqual(otherValidationMessages)
      });

      it('should hide the list when the field becomes valid', () => {
        expect(group.touched).toEqual(true)
        expect(group.valid).toEqual(false)

        const html: HTMLUListElement | null = getHtmlRoot()
        expect(html).not.toBeNull()

        expect(html?.querySelectorAll('[data-testid="error-list-item"]'))
          .toHaveLength(4)

        // change the validity of the field (valid field)
        field.setValue('abcdefghijkl')
        fixture.detectChanges()

        expect(group.valid).toEqual(true)
        expect(group.touched).toEqual(true)

        expect(getHtmlRoot()).toBeNull()
      });
    })
  })
});
