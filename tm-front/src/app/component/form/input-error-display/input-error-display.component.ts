import {Component, input} from '@angular/core';
import {FormControl} from "@angular/forms";
import {InstancedFormControl} from "../../../core/type/instanced-form-control";
import {getValidationMessages} from "../../../core/validator/validation-messages";

@Component({
  selector: 'app-input-error-display',
  standalone: true,
  imports: [],
  templateUrl: './input-error-display.component.html',
  styleUrl: './input-error-display.component.scss'
})
export class InputErrorDisplayComponent {
  public field = input<InstancedFormControl | undefined>(undefined)

  public getFieldErrors(item: FormControl | undefined): string[] {
    if( undefined === item ) {
      return []
    }

    if( item.parent?.invalid && (item.parent.dirty || item.parent.touched) ) {
      if( null === item?.errors || undefined === item?.errors ) {
        return []
      }

      return getValidationMessages(item.errors)
    }

    return []
  }
}
