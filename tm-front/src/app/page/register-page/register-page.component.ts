import {Component, inject} from '@angular/core';
import {
  RegisterFormComponent,
  RegisterFormOutputPayload
} from "../../component/auth/register-form/register-form.component";
import {RegisterRequest} from "../../core/model/auth";
import {AuthService} from "../../service/auth.service";
import {Router} from "@angular/router";

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [
    RegisterFormComponent
  ],
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.scss'
})
export class RegisterPageComponent {
  private readonly authService = inject(AuthService)
  private readonly router = inject(Router)

  public onRegisterFormSubmit(data: RegisterFormOutputPayload) {
    const request: RegisterRequest = {
      ...data
    }

    this.authService.register(request).subscribe({
      next: () => {
        console.log("Successfully registered !")
        this.router.navigate(["login"])
      },
      error: err => console.error("Unknown error when registering", err)
    })
  }
}
