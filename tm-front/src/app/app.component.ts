import {Component, inject} from '@angular/core';
import {Router, RouterLink, RouterOutlet} from '@angular/router';
import {AuthService} from "./service/auth.service";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'tm-front';

  public readonly authService = inject(AuthService)
  public readonly router = inject(Router)

  public onDisconnectButtonClick(): void {
    this.authService.logout()
    this.router.navigate(['login']);
  }
}
