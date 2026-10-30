import {FormControl} from "@angular/forms";

/**
 * Type of a FormControl created with `new FormControl(value, validators)` (without `nonNullable`),
 * whose value can be reset to `null`.
 */
export type InstancedFormControl<T = unknown> = FormControl<T | null>
