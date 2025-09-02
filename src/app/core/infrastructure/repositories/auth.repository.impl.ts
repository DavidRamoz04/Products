import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, map } from 'rxjs';
import { User, LoginCredentials, AuthToken } from '../../domain/entities/user.entity';
import { AuthRepository } from '../../domain/repositories/auth.repository';
import { AuthApiDataSource } from '../data-sources/auth-api.data-source';

@Injectable({
  providedIn: 'root'
})
export class AuthRepositoryImpl implements AuthRepository {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private tokenSubject = new BehaviorSubject<AuthToken | null>(null);

  constructor(private authApiDataSource: AuthApiDataSource) {
    this.loadStoredAuth();
  }

  login(credentials: LoginCredentials): Observable<{ user: User; token: AuthToken }> {
    return this.authApiDataSource.login(credentials).pipe(
      map(result => {
        console.log('API Response:', result);
        
        // Handle token - API returns string, we need AuthToken object
        const tokenString = typeof result.token === 'string' ? result.token : result.token.token;
        
        // Decode JWT token to extract user info
        const tokenPayload = this.decodeJWT(tokenString);
        console.log('JWT Payload:', tokenPayload);
        
        // Create AuthToken object
        const authToken: AuthToken = {
          token: tokenString,
          expiresAt: tokenPayload.exp ? new Date(tokenPayload.exp * 1000) : new Date(Date.now() + 24 * 60 * 60 * 1000)
        };
        
        // Create user from JWT payload
        const user: User = {
          id: tokenPayload.sub || result.user?.id || '1',
          email: credentials.email,
          role: tokenPayload.admin ? 'admin' : 'user',
          createdAt: new Date()
        };
        
        console.log('Setting user:', user);
        this.setCurrentUser(user);
        this.setToken(authToken);
        this.storeAuth(user, authToken);
        return { user, token: authToken };
      })
    );
  }

  logout(): Observable<void> {
    return this.authApiDataSource.logout().pipe(
      map(() => {
        this.clearAuth();
      })
    );
  }

  getCurrentUser(): Observable<User | null> {
    return this.currentUserSubject.asObservable();
  }

  isAuthenticated(): Observable<boolean> {
    return this.currentUserSubject.pipe(
      map(user => user !== null && this.isTokenValid())
    );
  }

  refreshToken(): Observable<AuthToken> {
    return this.authApiDataSource.refreshToken().pipe(
      map(token => {
        this.setToken(token);
        this.storeToken(token);
        return token;
      })
    );
  }

  private setCurrentUser(user: User): void {
    this.currentUserSubject.next(user);
  }

  private setToken(token: AuthToken): void {
    this.tokenSubject.next(token);
  }

  private isTokenValid(): boolean {
    const token = this.tokenSubject.value;
    return token !== null && new Date() < token.expiresAt;
  }

  private storeAuth(user: User, token: AuthToken): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('authToken', JSON.stringify(token));
  }

  private storeToken(token: AuthToken): void {
    localStorage.setItem('authToken', JSON.stringify(token));
  }

  private loadStoredAuth(): void {
    const storedUser = localStorage.getItem('currentUser');
    const storedToken = localStorage.getItem('authToken');

    if (storedUser && storedToken && storedUser !== 'undefined' && storedToken !== 'undefined') {
      try {
        const user = JSON.parse(storedUser);
        const token = JSON.parse(storedToken);
        
        if (token.expiresAt && new Date() < new Date(token.expiresAt)) {
          this.setCurrentUser(user);
          this.setToken(token);
        } else {
          this.clearAuth();
        }
      } catch (error) {
        console.error('Error parsing stored auth data:', error);
        this.clearAuth();
      }
    } else {
      this.clearAuth();
    }
  }

  private clearAuth(): void {
    this.currentUserSubject.next(null);
    this.tokenSubject.next(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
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
      return {};
    }
  }
}
