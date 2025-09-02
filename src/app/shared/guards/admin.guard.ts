import { Injectable, Inject } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { Observable, map, of } from 'rxjs';
import { AuthRepository } from '../../core/domain/repositories/auth.repository';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(
    @Inject('AuthRepository') private authRepository: AuthRepository,
    private router: Router
  ) {}

  canActivate(): Observable<boolean> {
    console.log('AdminGuard - canActivate called');
    
    // Since only admin users can login, just check if token exists and is valid
    const token = this.getStoredToken();
    if (!token) {
      console.log('AdminGuard - No token found, redirecting to login');
      this.router.navigate(['/login']);
      return of(false);
    }

    // Verify token is not expired
    if (this.isTokenExpired(token)) {
      console.log('AdminGuard - Token expired, redirecting to login');
      this.router.navigate(['/login']);
      return of(false);
    }
    
    console.log('AdminGuard - Access granted - valid token found');
    return of(true);
  }

  private getStoredToken(): string | null {
    try {
      const storedToken = localStorage.getItem('authToken');
      if (storedToken && storedToken !== 'undefined') {
        const tokenObj = JSON.parse(storedToken);
        return tokenObj.token || null;
      }
    } catch (error) {
      console.error('Error getting stored token:', error);
    }
    return null;
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = this.decodeJWT(token);
      if (!payload || !payload.exp) {
        return true; // If no expiration, consider expired
      }
      
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp < currentTime;
    } catch (error) {
      console.error('Error checking token expiration:', error);
      return true; // If error, consider expired
    }
  }

  private decodeJWT(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Error decoding JWT:', error);
      return null;
    }
  }
}
