import {Component, computed, output, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {InputErrorDisplayComponent} from "../../form/input-error-display/input-error-display.component";
import {
  AUTH_LOGIN_PASSWORD_MAX_CHARS,
  AUTH_LOGIN_PASSWORD_MIN_CHARS,
  AUTH_LOGIN_USERNAME_MAX_CHARS,
  AUTH_LOGIN_USERNAME_MIN_CHARS
} from "../../../core/model/auth";
import {notBlankValidator} from "../../../core/validator/not-blank-validator";
import {PasswordVisibilityFieldType} from "../../../core/type/forms";

export interface LoginFormFieldOptions {
  username: {
    min: number,
    max: number,
  },
  password: {
    min: number,
    max: number
  },
}

/** Output of this form */
export interface LoginFormOutputPayload {
  username: string;
  password: string;
}

/**
 * A login (username and password) form.
 */
@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    InputErrorDisplayComponent
  ],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.scss'
})
export class LoginFormComponent {

  /** Field options. */
  public readonly fieldOptions = signal<LoginFormFieldOptions>({
    username: {
      min: AUTH_LOGIN_USERNAME_MIN_CHARS,
      max: AUTH_LOGIN_USERNAME_MAX_CHARS,
    },
    password: {
      min: AUTH_LOGIN_PASSWORD_MIN_CHARS,
      max: AUTH_LOGIN_PASSWORD_MAX_CHARS,
    }
  })

  public readonly loginSubmit = output<LoginFormOutputPayload>()

  public readonly loginForm = new FormGroup({
    username: new FormControl('', [
      Validators.required,
      // Disabled here because there are no (for now) minimum chars for the username field.
      //Validators.minLength(this.fieldOptions().username.min),
      Validators.maxLength(this.fieldOptions().username.max),
      notBlankValidator(),
    ]),
    password: new FormControl('', [
      Validators.required,
      // Disabled here because there are no (for now) minimum chars for the password field.
      //Validators.minLength(this.fieldOptions().password.min),
      Validators.maxLength(this.fieldOptions().password.max),
      notBlankValidator()
    ])
  })

  private readonly internalIsPasswordSeeable = signal<boolean>(false)
  public readonly isPasswordSeeable = this.internalIsPasswordSeeable.asReadonly()

  public readonly passwordFieldType = computed<PasswordVisibilityFieldType>(() => this.internalIsPasswordSeeable() ? 'text' : 'password')

  public onSubmit(): void {
    if( this.loginForm.invalid ) {
      this.loginForm.markAllAsTouched()
      return;
    }

    const obj: LoginFormOutputPayload = {
      username: this.loginForm.controls.username.value as string,
      password: this.loginForm.controls.password.value as string,
    }

    this.loginSubmit.emit(obj)
  }

  public onSeePasswordClick(): void {
    this.internalIsPasswordSeeable.set(!this.isPasswordSeeable())
  }
}
