import {Component, computed, output, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {FormFieldMinMax, PasswordVisibilityFieldType} from "../../../core/type/forms";
import {
  AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS,
  AUTH_REGISTER_PASSWORD_MAX_CHARS,
  AUTH_REGISTER_PASSWORD_MIN_CHARS,
  AUTH_REGISTER_USERNAME_MAX_CHARS,
  AUTH_REGISTER_USERNAME_MIN_CHARS
} from "../../../core/model/auth";
import {notBlankValidator} from "../../../core/validator/not-blank-validator";
import {InputErrorDisplayComponent} from "../../form/input-error-display/input-error-display.component";

export interface RegisterFormFieldOptions {
  username: FormFieldMinMax,
  password: FormFieldMinMax,
  displayName: {
    max: number,
  }
}

export interface RegisterFormOutputPayload {
  username: string,
  password: string,
  displayName?: string,
}

@Component({
  selector: 'app-register-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    InputErrorDisplayComponent
  ],
  templateUrl: './register-form.component.html',
  styleUrl: './register-form.component.scss'
})
export class RegisterFormComponent {

  public readonly fieldOptions = signal<RegisterFormFieldOptions>({
    username: {
      min: AUTH_REGISTER_USERNAME_MIN_CHARS,
      max: AUTH_REGISTER_USERNAME_MAX_CHARS,
    },
    password: {
      min: AUTH_REGISTER_PASSWORD_MIN_CHARS,
      max: AUTH_REGISTER_PASSWORD_MAX_CHARS,
    },
    displayName: {
      max: AUTH_REGISTER_DISPLAY_NAME_MAX_CHARS
    }
  })

  public readonly registerForm = new FormGroup({
    username: new FormControl('', [
      Validators.required,
      notBlankValidator(),
      Validators.minLength(this.fieldOptions().username.min),
      Validators.maxLength(this.fieldOptions().username.max),
    ]),
    password: new FormControl('', [
      Validators.required,
      notBlankValidator(),
      Validators.minLength(this.fieldOptions().password.min),
      Validators.maxLength(this.fieldOptions().password.max),
    ]),
    displayName: new FormControl('', [
      Validators.maxLength(this.fieldOptions().displayName.max)
    ])
  })

  public readonly registerSubmit = output<RegisterFormOutputPayload>()

  private readonly internalIsPasswordSeeable = signal<boolean>(false)
  public readonly isPasswordSeeable = this.internalIsPasswordSeeable.asReadonly()
  public readonly passwordFieldType = computed<PasswordVisibilityFieldType>(() => this.internalIsPasswordSeeable() ? 'text' : 'password')

  public onRegisterFormSubmit(): void {
    if( this.registerForm.invalid ) {
      this.registerForm.markAllAsTouched()
      return;
    }

    const obj: RegisterFormOutputPayload = {
      username: this.registerForm.controls.username.value as string,
      password: this.registerForm.controls.password.value as string,
    }

    const displayName = this.registerForm.controls.displayName.value

    if( null !== displayName && displayName.length > 0 ) {
      obj.displayName = displayName as string
    }

    this.registerSubmit.emit(obj)
  }

  public onSeePasswordClick(): void {
    this.internalIsPasswordSeeable.set(!this.isPasswordSeeable())
  }
}
