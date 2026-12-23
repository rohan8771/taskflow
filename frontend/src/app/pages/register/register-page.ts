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
  selector: 'app-register-page',
  imports: [IonButton, IonContent, IonInput, ReactiveFormsModule, RouterLink],
  templateUrl: './register-page.html',
  styleUrl: '../login/login-page.css',
})
export class RegisterPage {
  successMessage = signal('');
  apiError = signal('');
  isSubmitting = signal(false);

  constructor(private authService: AuthService) {}

  registerForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(255)],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
  });

  onSubmit(): void {
    this.successMessage.set('');
    this.apiError.set('');

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const { name, email, password } = this.registerForm.getRawValue();

    this.authService.register(name.trim(), email.trim(), password).subscribe({
      next: (response) => {
        this.isSubmitting.set(false);
        this.successMessage.set(`Account created for ${response.data.user.email}. You can now sign in.`);
      },
      error: (error: unknown) => {
        this.isSubmitting.set(false);
        if (isRequestTimeout(error)) {
          this.apiError.set('The request timed out. Your account may have been created; try signing in before registering again.');
        } else if (error instanceof HttpErrorResponse && error.status === 0) {
          this.apiError.set('Could not connect to the server. Check that the backend is running.');
        } else if (error instanceof HttpErrorResponse && error.status === 409) {
          this.apiError.set('An account with this email already exists.');
        } else {
          this.apiError.set('Registration failed. Please check your details and try again.');
        }
      },
    });
  }
}
