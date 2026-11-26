import {Component, inject} from '@angular/core';
import {LoginFormComponent, LoginFormOutputPayload} from "../../component/auth/login-form/login-form.component";
import {AuthService} from "../../service/auth.service";
import {LoginRequest} from "../../core/model/auth";
import {Router} from "@angular/router";

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [
    LoginFormComponent
  ],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss'
})
export class LoginPageComponent {
  private readonly authService = inject(AuthService)
  private readonly router = inject(Router)

  public onLoginSubmit(form: LoginFormOutputPayload): void {
    const sentData: LoginRequest = {
      username: form.username,
      password: form.password
    }

    this.authService.login(sentData).subscribe({
      next: () => {
        console.log("Successfully logged in !")
        this.router.navigate(['/task'])
      },
      error: (err) => console.error("Unknown error when logging in !", err)
    })
  }
}
