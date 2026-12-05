import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import { RegistrationService } from '../../../core/services/registration';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  // Same RegistrationService instance as the rest of the app -> the badge updates live
  protected registrations = inject(RegistrationService);
  protected auth = inject(AuthService);
  private router = inject(Router);
  protected menuOpen = signal(false);

  logout(): void {
    this.auth.logout();
    this.menuOpen.set(false);
    this.router.navigate(['/events']);
  }
}
