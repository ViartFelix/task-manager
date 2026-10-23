import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputErrorDisplayComponent } from './input-error-display.component';
import {TestProviders} from "../../../test/test-providers";
import {FormControl, FormGroup, Validators} from "@angular/forms";

jest.mock("../../../core/validator/validation-messages")

import { getValidationMessages } from "../../../core/validator/validation-messages";

describe('InputErrorDisplayComponent', () => {
  let component: InputErrorDisplayComponent;
  let fixture: ComponentFixture<InputErrorDisplayComponent>;

  beforeEach(async () => {
    jest.clearAllMocks();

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
      it('should return an empty array if the field is undefined', () => {
        expect(component.getFieldErrors(undefined)).toHaveLength(0);
      });

      it('should return an empty array if the field has no parent', () => {
        const field = new FormControl()
        field.setParent(null)

        expect(component.getFieldErrors(field)).toHaveLength(0);
      });

      it('should return an empty array if the form is pristine and untouched', () => {
        const field = new FormControl()
        const group = new FormGroup([])

        field.setParent(group)

        expect(group.pristine).toBe(true)
        expect(group.untouched).toBe(true)

        expect(component.getFieldErrors(field)).toHaveLength(0);
      });

      it('should return an empty array if the field is valid', () => {
        const field = new FormControl()

        expect(field.valid).toBe(true)

        expect(component.getFieldErrors(field)).toHaveLength(0)
      });

      it('should return the messages if the form is touched and the field is invalid', () => {
        jest.mocked(getValidationMessages).mockReturnValue([
          'i am a validation error !',
          'yepee?',
          'oh no, a form error !'
        ])

        const field = new FormControl('', [
          Validators.minLength(50)
        ])

        const group = new FormGroup({field: field})

        group.controls.field.setValue('aaa')
        group.markAllAsTouched()

        expect(group.touched).toBe(true)
        expect(group.invalid).toBe(true)

        expect(component.getFieldErrors(field)).toEqual([
          'i am a validation error !',
          'yepee?',
          'oh no, a form error !'
        ])
      });

      it('should return the messages if the form is dirty and the field is invalid', () => {
        jest.mocked(getValidationMessages).mockReturnValue([
          'i am a validation error !',
          'yepee?',
          'oh no, a form error !'
        ])

        const field = new FormControl('', [
          Validators.minLength(50)
        ])

        const group = new FormGroup({field: field})

        group.controls.field.setValue('aaa')
        group.markAsDirty()

        expect(group.dirty).toBe(true)
        expect(group.invalid).toBe(true)

        expect(component.getFieldErrors(field)).toEqual([
          'i am a validation error !',
          'yepee?',
          'oh no, a form error !'
        ])
      });

      it('should pass all the field errors to getValidationMessages', () => {
        jest.mocked(getValidationMessages).mockReturnValue([
          'i am a validation error !',
          'yepee?',
        ])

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

        // result
        component.getFieldErrors(field)

        expect(getValidationMessages).toHaveBeenCalledTimes(1)
        expect(getValidationMessages).toHaveBeenCalledWith(field.errors)
      });
    })
  })

  describe("html", () => {
    it('should not display anything if no field is given', () => {

    });

    it('should not display anything while the form is untouched', () => {

    });

    it('should not display anything if the field is valid', () => {

    });

    it('should display the error list once the form is touched', () => {

    });

    it('should display one list item per error', () => {

    });

    it('should display the error message text', () => {

    });

    it('should update the errors when the value changes', () => {

    });

    it('should hide the list when the field becomes valid', () => {

    });
  })


});
