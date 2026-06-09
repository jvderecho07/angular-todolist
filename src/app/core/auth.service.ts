import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private _email = '';
  private _loggedIn = false;

  constructor(private supa: SupabaseService, private router: Router) {
    // Restore session from Supabase on app start
    this.supa.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user) {
        this._email    = user.email ?? '';
        this._loggedIn = true;
      }
    });
  }

  get isLoggedIn(): boolean { return this._loggedIn; }
  get email(): string       { return this._email; }

  /** Sign in with Supabase — returns error message or null on success */
  async signIn(email: string, password: string): Promise<string | null> {
    const { data, error } = await this.supa.signIn(email, password);
    if (error) return error.message;
    this._email    = data.user?.email ?? email;
    this._loggedIn = true;
    return null;
  }

  /** Sign up with Supabase — returns error message or null on success */
  async signUp(email: string, password: string): Promise<string | null> {
    const { data, error } = await this.supa.signUp(email, password);
    if (error) return error.message;
    // Auto-login after sign up if session is returned
    if (data.session) {
      this._email    = data.user?.email ?? email;
      this._loggedIn = true;
    }
    return null;
  }

  /** Sign out and redirect to login */
  async signOut(): Promise<void> {
    await this.supa.signOut();
    this._loggedIn = false;
    this._email    = '';
    this.router.navigate(['/login']);
  }
}
