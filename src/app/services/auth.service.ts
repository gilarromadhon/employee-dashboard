import { Injectable } from '@angular/core';

const SESSION_KEY = 'employee-app.isLoggedIn';

// NOTE: hardcoded for this skeleton project only. Replace with a real
// authentication call to a backend API before using this in production.
const VALID_USERNAME = 'admin';
const VALID_PASSWORD = 'admin123';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  /**
   * Validates the given credentials against the hardcoded admin account.
   * On success, marks the session as logged in (persisted in sessionStorage
   * so a page refresh does not immediately kick the user back to /login).
   */
  login(username: string, password: string): boolean {
    const isValid = username === VALID_USERNAME && password === VALID_PASSWORD;

    if (isValid) {
      sessionStorage.setItem(SESSION_KEY, 'true');
    }

    return isValid;
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
  }

  isLoggedIn(): boolean {
    return sessionStorage.getItem(SESSION_KEY) === 'true';
  }
}
