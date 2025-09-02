import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { LoginCredentials, User, AuthToken } from '../entities/user.entity';
import { AuthRepository } from '../repositories/auth.repository';

@Injectable({
  providedIn: 'root'
})
export class LoginUseCase {
  constructor(@Inject('AuthRepository') private authRepository: AuthRepository) {}

  execute(credentials: LoginCredentials): Observable<{ user: User; token: AuthToken }> {
    return this.authRepository.login(credentials);
  }
}
