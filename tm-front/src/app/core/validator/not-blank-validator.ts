import {AbstractControl, ValidationErrors, ValidatorFn} from "@angular/forms";

/**
 * Check that the given value is not blank.
 */
export function notBlankValidator(): ValidatorFn {
  const regex = new RegExp('^\\s+$')

  return (control: AbstractControl): ValidationErrors | null => {
    return regex.test(control.value)
      ? {
        notBlankValidator: {
          actualValue: control.value
        }
      }
      : null
  }
}
