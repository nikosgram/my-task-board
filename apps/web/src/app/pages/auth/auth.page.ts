import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './auth.page.html',
  styleUrl: './auth.page.scss',
})
export class AuthPage {
  private fb = inject(FormBuilder);
  isSignup = false;
  isLoading = false;
  errorMessage = '';

  form = this.fb.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  toggleMode() {
    this.isSignup = !this.isSignup;
    this.errorMessage = '';
  }

  submit() {
    if (this.form.invalid || this.isLoading) {
      this.form.markAllAsTouched();

      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { name, email, password } = this.form.value;

    const auth$ = this.isSignup
      ? this.authService.signup({
          name: name || undefined,
          email: email as string,
          password: password as string,
        })
      : this.authService.login({
          email: email as string,
          password: password as string,
        });

    auth$.subscribe({
      next: (response) => {
        const boardId = response.user.defaultBoardId;

        if (boardId) {
          this.router.navigate(['/board', boardId]);
        } else {
          this.router.navigate(['/board']);
        }

        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage =
          err?.error?.message || 'Unable to authenticate. Try again.';
        this.isLoading = false;
      },
    });
  }
}
