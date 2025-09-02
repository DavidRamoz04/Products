import { Observable } from 'rxjs';
import { User, LoginCredentials, AuthToken } from '../entities/user.entity';

export interface AuthRepository {
  login(credentials: LoginCredentials): Observable<{ user: User; token: AuthToken }>;
  logout(): Observable<void>;
  getCurrentUser(): Observable<User | null>;
  isAuthenticated(): Observable<boolean>;
  refreshToken(): Observable<AuthToken>;
}
