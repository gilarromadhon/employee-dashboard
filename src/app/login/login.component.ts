import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  onSubmit(): void {
    this.errorMessage = '';

    if (!this.username || !this.password) {
      this.errorMessage = 'Username and password are required.';
      return;
    }

    // NOTE: credentials are hardcoded for this skeleton (admin / admin123).
    // Replace AuthService.login() with a real API call when wiring up a backend.
    const success = this.authService.login(this.username, this.password);

    if (!success) {
      this.errorMessage = 'Incorrect username or password.';
      return;
    }

    this.router.navigate(['/employees']);
  }
}
