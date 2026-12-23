import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular/ion-button';
import { IonContent } from '@ionic/angular/ion-content';
import { IonInput } from '@ionic/angular/ion-input';
import { isRequestTimeout, readTimeoutMessage } from '../../api-timeout';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [IonButton, IonContent, IonInput, ReactiveFormsModule, RouterLink],
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
})
export class LoginPage {
  apiError = signal('');
  isSubmitting = signal(false);

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
  });

  onSubmit(): void {
    this.apiError.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const { email, password } = this.loginForm.getRawValue();

    this.authService.login(email, password).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigateByUrl('/dashboard');
      },
      error: (error: unknown) => {
        this.isSubmitting.set(false);
        if (isRequestTimeout(error)) {
          this.apiError.set(readTimeoutMessage);
        } else if (error instanceof HttpErrorResponse && error.status === 0) {
          this.apiError.set('Could not connect to the server. Check that the backend is running.');
        } else if (error instanceof HttpErrorResponse && error.status === 401) {
          this.apiError.set('Invalid email or password.');
        } else {
          this.apiError.set('Sign in failed. Please try again.');
        }
      },
    });
  }
}
