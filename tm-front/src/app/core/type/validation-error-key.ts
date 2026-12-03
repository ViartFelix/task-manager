/**
 * Error keys set by Angular's built-in validators (`Validators.*`).
 * `Validators.requiredTrue` also sets the `required` key.
 */
export type AngularValidationErrorKey =
  | 'required'
  | 'min'
  | 'max'
  | 'minlength'
  | 'maxlength'
  | 'email'
  | 'pattern'

/**
 * Error keys set by the custom validators of the project.
 * @see {enumValidator}
 */
export type CustomValidationErrorKey =
  | 'enumValidator'
  | 'notBlankValidator'

/**
 * Any error key a form control of the project can have.
 */
export type ValidationErrorKey = AngularValidationErrorKey | CustomValidationErrorKey
