import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email    = '';
  password = '';
  loading  = false;
  errorMsg = '';
  infoMsg  = '';
  mode: 'signin' | 'signup' = 'signin';

  constructor(private router: Router, private auth: AuthService) {}

  get isSignUp(): boolean { return this.mode === 'signup'; }

  switchMode(): void {
    this.mode     = this.isSignUp ? 'signin' : 'signup';
    this.errorMsg = '';
    this.infoMsg  = '';
  }

  async onSubmit(): Promise<void> {
    this.errorMsg = '';
    this.infoMsg  = '';

    if (!this.email.trim() || !this.password.trim()) {
      this.errorMsg = 'Please enter your email and password.';
      return;
    }

    if (this.password.length < 6) {
      this.errorMsg = 'Password must be at least 6 characters.';
      return;
    }

    this.loading = true;

    try {
      if (this.isSignUp) {
        const err = await this.auth.signUp(this.email.trim(), this.password);
        if (err) {
          this.errorMsg = err;
        } else {
          // Supabase may require email confirmation
          this.infoMsg = 'Account created! Check your email to confirm, then sign in.';
          this.mode = 'signin';
          this.password = '';
        }
      } else {
        const err = await this.auth.signIn(this.email.trim(), this.password);
        if (err) {
          this.errorMsg = err;
        } else {
          this.router.navigate(['/home']);
        }
      }
    } finally {
      this.loading = false;
    }
  }
}
