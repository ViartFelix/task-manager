import {AbstractControl, ValidationErrors, ValidatorFn} from "@angular/forms";

/**
 * Validates that the given value is from an enum.
 */
export function enumValidator<T extends object>(object: T): ValidatorFn {
  const allCases: string[] = Object.values(object);

  return (control: AbstractControl): ValidationErrors | null => {
    return allCases.includes(control.value)
      ? null
      : {
        enumValidator: {
          allowedValues: allCases,
          actualValue: control.value,
        }
      }
  }
}
