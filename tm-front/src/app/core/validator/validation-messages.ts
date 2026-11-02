import {ValidationErrors} from "@angular/forms";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ValidationMessageFn = (error: any) => string

/**
 * Human-readable message for each validation error key.
 * The function receives the error payload set by the validator.
 */
const validationMessages: Record<string, ValidationMessageFn> = {
  required: () => 'This field is required.',
  minlength: (error) => `This field must contain at least ${error.requiredLength} characters.`,
  maxlength: (error) => `This field must contain at most ${error.requiredLength} characters.`,
  min: (error) => `This value must be greater than or equal to ${error.min}.`,
  max: (error) => `This value must be less than or equal to ${error.max}.`,
  email: () => 'This is not a valid email address.',
  pattern: () => 'This value has an invalid format.',
  enumValidator: () => 'This is not a valid choice.',
}

/**
 * Converts the errors of a control into readable messages.
 */
export function getValidationMessages(errors: ValidationErrors): string[] {
  return Object.entries(errors).map(([key, error]) => {
    const messageFn = validationMessages[key]

    return undefined !== messageFn
      ? messageFn(error)
      : `Invalid value (${key}).`
  })
}
