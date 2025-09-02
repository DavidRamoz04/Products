import { Injectable, Inject } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { Observable, map } from 'rxjs';
import { AuthRepository } from '../../core/domain/repositories/auth.repository';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    @Inject('AuthRepository') private authRepository: AuthRepository,
    private router: Router
  ) {}

  canActivate(): Observable<boolean> {
    return this.authRepository.isAuthenticated().pipe(
      map(isAuth => {
        if (!isAuth) {
          this.router.navigate(['/login']);
          return false;
        }
        return true;
      })
    );
  }
}
