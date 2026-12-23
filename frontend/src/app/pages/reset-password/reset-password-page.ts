import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular/ion-button';
import { IonContent } from '@ionic/angular/ion-content';
import { IonInput } from '@ionic/angular/ion-input';
import { isRequestTimeout } from '../../api-timeout';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset-password-page',
  imports: [IonButton, IonContent, IonInput, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password-page.html',
  styleUrl: '../login/login-page.css',
})
export class ResetPasswordPage implements OnInit {
  token = signal('');
  isSubmitting = signal(false);
  isComplete = signal(false);
  passwordMismatch = signal(false);
  apiError = signal('');

  resetPasswordForm = new FormGroup({
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
    confirmPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token') ?? '';
    if (/^[0-9a-f]{64}$/.test(token)) {
      this.token.set(token);
    }
  }

  onSubmit(): void {
    this.apiError.set('');
    this.passwordMismatch.set(false);

    if (this.resetPasswordForm.invalid) {
      this.resetPasswordForm.markAllAsTouched();
      return;
    }

    const { password, confirmPassword } = this.resetPasswordForm.getRawValue();
    if (password !== confirmPassword) {
      this.passwordMismatch.set(true);
      return;
    }
    if (new TextEncoder().encode(password).length > 72) {
      this.apiError.set('Password must be at most 72 UTF-8 bytes.');
      return;
    }

    this.isSubmitting.set(true);
    this.authService.resetPassword(this.token(), password).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.isComplete.set(true);
      },
      error: (error: unknown) => {
        this.isSubmitting.set(false);
        if (isRequestTimeout(error)) {
          this.apiError.set('The request timed out. Your password may have been reset; try signing in with the new password.');
        } else if (error instanceof HttpErrorResponse && error.status === 400) {
          this.apiError.set('This reset link is invalid or has expired. Request a new link.');
        } else if (error instanceof HttpErrorResponse && error.status === 0) {
          this.apiError.set('Could not connect to the server. Check that the backend is running.');
        } else {
          this.apiError.set('Could not reset your password. Please try again.');
        }
      },
    });
  }
}
