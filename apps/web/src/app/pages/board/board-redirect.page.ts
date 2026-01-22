import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-board-redirect',
  standalone: true,
  imports: [CommonModule],
  template: '<div class="loading">Loading your board...</div>',
  styles: [
    `
      .loading {
        padding: 3rem;
        text-align: center;
        color: #6a6173;
      }
    `,
  ],
})
export class BoardRedirectPage implements OnInit {
  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit() {
    const existing = this.authService.user$.value;

    if (existing?.defaultBoardId) {
      this.router.navigate(['/board', existing.defaultBoardId]);

      return;
    }

    this.authService.getMe().subscribe({
      next: (user) => {
        if (user.defaultBoardId) {
          this.router.navigate(['/board', user.defaultBoardId]);
        } else {
          this.router.navigate(['/auth']);
        }
      },
      error: () => {
        this.router.navigate(['/auth']);
      },
    });
  }
}
