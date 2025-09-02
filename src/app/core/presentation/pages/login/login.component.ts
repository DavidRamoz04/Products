import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LoginUseCase } from '../../../domain/use-cases/login.use-case';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private loginUseCase: LoginUseCase,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(5)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      
      this.loginUseCase.execute(this.loginForm.value).subscribe({
        next: (result) => {
          console.log('Login successful:', result);
          this.isLoading = false;
          // Navigate immediately since auth state is already updated in the repository
          this.router.navigate(['/admin']).then(success => {
            console.log('Navigation result:', success);
          }).catch(error => {
            console.error('Navigation error:', error);
          });
        },
        error: (error) => {
          console.log(error);
          this.isLoading = false;
          this.errorMessage = 'Credenciales inválidas. Intenta de nuevo.';
        }
      });
    }
  }

  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }
}
