import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { LoginCredentials, User, AuthToken } from '../../domain/entities/user.entity';

@Injectable({
  providedIn: 'root'
})
export class AuthApiDataSource {
  private readonly apiUrl = 'http://10.72.5.90:5050/api/Auth/login';

  constructor(private http: HttpClient) {}

  login(credentials: LoginCredentials): Observable<{ user: User; token: AuthToken }> {
    // Use real API call
    return this.http.post<{ user: User; token: AuthToken }>(this.apiUrl, credentials);
    
    // Mock implementation for demo - uncomment if API is not available
    // if (credentials.email === 'admin@catalog.com' && credentials.password === 'admin123') {
    //   const user: User = {
    //     id: '1',
    //     email: credentials.email,
    //     role: 'admin',
    //     createdAt: new Date()
    //   };
    //   const token: AuthToken = {
    //     token: 'mock-jwt-token-' + Date.now(),
    //     expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    //   };
    //   return of({ user, token });
    // }
    // throw new Error('Invalid credentials');
  }

  logout(): Observable<void> {
    return of(void 0);
  }

  refreshToken(): Observable<AuthToken> {
    const token: AuthToken = {
      token: 'refreshed-jwt-token-' + Date.now(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    };
    return of(token);
  }
}
