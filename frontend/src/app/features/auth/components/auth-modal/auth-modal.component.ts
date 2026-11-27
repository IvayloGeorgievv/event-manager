import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { LoginRequest, RegisterRequest } from '../../models/auth.model';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-auth-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './auth-modal.component.html',
  styleUrl: './auth-modal.component.css'
})
export class AuthModalComponent {
  private readonly fb: FormBuilder = inject(FormBuilder);
  public readonly authService: AuthService = inject(AuthService);

  isLoading: boolean = false;
  errorMessage: string | null = null;

  authForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    firstName: [''],
    lastName: [''],
  });

  setMode(newMode: 'login' | 'register'): void {
    if (this.authService.mode() === newMode) return;

    this.authService.setMode(newMode);
    this.errorMessage = null;
    this.authForm.reset();

    const firstNameControl: AbstractControl | null = this.authForm.get('firstName');
    const lastNameControl: AbstractControl | null = this.authForm.get('lastName');

    if (newMode === 'login') {
      firstNameControl?.clearValidators();
      lastNameControl?.clearValidators();
    } else {
      firstNameControl?.setValidators([Validators.required]);
      lastNameControl?.setValidators([Validators.required]);
    }

    firstNameControl?.updateValueAndValidity();
    lastNameControl?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.authForm.invalid) {
      this.errorMessage = "Please fill in all required fields correctly.";
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    if (this.authService.mode() === 'login') {
      const loginPayload: LoginRequest = {
        email: this.authForm.value.email,
        password: this.authForm.value.password
      };

      this.authService.login(loginPayload).subscribe({
        next: (): void => this.closeModal(),
        error: (err: HttpErrorResponse): void => this.handleError(err)
      });
    } else {
      const registerPayload: RegisterRequest = {
        email: this.authForm.value.email,
        password: this.authForm.value.password,
        firstName: this.authForm.value.firstName,
        lastName: this.authForm.value.lastName,
      };

      this.authService.register(registerPayload).subscribe({
        next: (): void => this.closeModal(),
        error: (err: HttpErrorResponse): void => this.handleError(err)
      });
    }
  }

  closeModal(): void {
    this.isLoading = false;
    this.authService.close();
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.closeModal();
    }
  }

  private handleError(err: HttpErrorResponse): void {
    this.isLoading = false;
    this.errorMessage = err.error?.message || 'An unexpected error occurred. Please try again.';
  }
}
