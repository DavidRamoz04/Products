import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import { User } from '../../../domain/entities/user.entity';
import { AuthRepository } from '../../../domain/repositories/auth.repository';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  currentUser$!: Observable<User | null>;

  constructor(
    @Inject('AuthRepository') private authRepository: AuthRepository,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser$ = this.authRepository.getCurrentUser();
  }

  logout(): void {
    this.authRepository.logout().subscribe(() => {
      this.router.navigate(['/']);
    });
  }
}
