import { Route } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { AuthPage } from './pages/auth/auth.page';
import { BoardRedirectPage } from './pages/board/board-redirect.page';
import { BoardPage } from './pages/board/board.page';

export const appRoutes: Route[] = [
  { path: 'auth', component: AuthPage },
  {
    path: 'board',
    canActivate: [authGuard],
    component: BoardRedirectPage,
  },
  {
    path: 'board/:id',
    canActivate: [authGuard],
    component: BoardPage,
  },
  { path: '', pathMatch: 'full', redirectTo: 'board' },
  { path: '**', redirectTo: 'board' },
];
