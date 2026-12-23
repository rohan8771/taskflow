import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular/ion-button';
import { IonContent } from '@ionic/angular/ion-content';
import { IonInput } from '@ionic/angular/ion-input';
import { isRequestTimeout } from '../../api-timeout';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password-page',
  imports: [IonButton, IonContent, IonInput, ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password-page.html',
  styleUrl: '../login/login-page.css',
})
export class ForgotPasswordPage {
  isSubmitting = signal(false);
  successMessage = signal('');
  apiError = signal('');

  forgotPasswordForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(255)],
    }),
  });

  constructor(private authService: AuthService) {}

  onSubmit(): void {
    this.successMessage.set('');
    this.apiError.set('');

    if (this.forgotPasswordForm.invalid) {
      this.forgotPasswordForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.authService.forgotPassword(this.forgotPasswordForm.controls.email.value.trim()).subscribe({
      next: (response) => {
        this.isSubmitting.set(false);
        this.successMessage.set(response.message);
      },
      error: (error: unknown) => {
        this.isSubmitting.set(false);
        if (isRequestTimeout(error)) {
          this.apiError.set('The request timed out. A reset email may have been sent; check your inbox before trying again.');
        } else if (error instanceof HttpErrorResponse && error.status === 0) {
          this.apiError.set('Could not connect to the server. Check that the backend is running.');
        } else if (error instanceof HttpErrorResponse && error.status === 503) {
          this.apiError.set('Email service is not configured. Please try again later.');
        } else {
          this.apiError.set('Could not request a reset link. Please try again.');
        }
      },
    });
  }
}
