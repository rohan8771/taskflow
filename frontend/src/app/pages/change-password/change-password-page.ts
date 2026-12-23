import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular/ion-button';
import { IonContent } from '@ionic/angular/ion-content';
import { IonInput } from '@ionic/angular/ion-input';
import { isRequestTimeout } from '../../api-timeout';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-change-password-page',
  imports: [IonButton, IonContent, IonInput, ReactiveFormsModule, RouterLink],
  templateUrl: './change-password-page.html',
  styleUrl: '../login/login-page.css',
})
export class ChangePasswordPage {
  isSubmitting = signal(false);
  passwordMismatch = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  changePasswordForm = new FormGroup({
    currentPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
    newPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
    confirmPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  onSubmit(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
    this.passwordMismatch.set(false);

    if (this.changePasswordForm.invalid) {
      this.changePasswordForm.markAllAsTouched();
      return;
    }

    const { currentPassword, newPassword, confirmPassword } = this.changePasswordForm.getRawValue();
    if (newPassword !== confirmPassword) {
      this.passwordMismatch.set(true);
      return;
    }
    if (
      new TextEncoder().encode(currentPassword).length > 72 ||
      new TextEncoder().encode(newPassword).length > 72
    ) {
      this.errorMessage.set('Passwords must be at most 72 UTF-8 bytes.');
      return;
    }

    this.isSubmitting.set(true);
    this.authService.changePassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.changePasswordForm.reset({ currentPassword: '', newPassword: '', confirmPassword: '' });
        this.successMessage.set('Password changed successfully.');
      },
      error: (error: unknown) => {
        this.isSubmitting.set(false);
        if (isRequestTimeout(error)) {
          this.errorMessage.set('The request timed out. Your password may have changed; check by signing in with the new password.');
        } else if (error instanceof HttpErrorResponse && error.status === 401) {
          this.authService.logout();
          this.router.navigateByUrl('/login');
        } else if (error instanceof HttpErrorResponse && error.status === 400) {
          this.errorMessage.set('Current password is incorrect.');
        } else if (error instanceof HttpErrorResponse && error.status === 409) {
          this.errorMessage.set('Your password changed elsewhere. Please try again.');
        } else if (error instanceof HttpErrorResponse && error.status === 0) {
          this.errorMessage.set('Could not connect to the server. Check that the backend is running.');
        } else {
          this.errorMessage.set('Could not change your password. Please try again.');
        }
      },
    });
  }
}
