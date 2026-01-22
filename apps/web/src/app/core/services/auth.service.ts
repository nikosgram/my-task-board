import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { AuthTokens, User } from '../models/task-board';
import { environment } from '../tokens/environment';

interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'taskboard_tokens';
  private readonly userKey = 'taskboard_user';

  readonly user$ = new BehaviorSubject<User | null>(this.getStoredUser());

  constructor(private http: HttpClient) {}

  signup(payload: { email: string; password: string; name?: string }) {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/signup`, payload)
      .pipe(tap((response) => this.handleAuth(response)));
  }

  login(payload: { email: string; password: string }) {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, payload)
      .pipe(tap((response) => this.handleAuth(response)));
  }

  refreshTokens() {
    const tokens = this.getTokens();

    if (!tokens?.refreshToken) {
      return null;
    }

    return this.http
      .post<{ tokens: AuthTokens }>(
        `${environment.apiUrl}/auth/refresh`,
        {},
        {
          headers: {
            Authorization: `Bearer ${tokens.refreshToken}`,
          },
        },
      )
      .pipe(
        tap((response) => {
          this.storeTokens(response.tokens);
        }),
      );
  }

  logout() {
    const tokens = this.getTokens();

    if (tokens?.accessToken) {
      this.http
        .post(
          `${environment.apiUrl}/auth/logout`,
          {},
          {
            headers: {
              Authorization: `Bearer ${tokens.accessToken}`,
            },
          },
        )
        .subscribe();
    }

    this.clearAuth();
  }

  getMe() {
    return this.http
      .get<User>(`${environment.apiUrl}/users/me`)
      .pipe(tap((user) => this.setUser(user)));
  }

  setDefaultBoard(boardId: string) {
    return this.http
      .put<{
        id: string;
        defaultBoardId: string;
      }>(`${environment.apiUrl}/users/default-board`, { boardId })
      .pipe(
        tap((response) => {
          const current = this.user$.value;

          if (current) {
            this.setUser({
              ...current,
              defaultBoardId: response.defaultBoardId,
            });
          }
        }),
      );
  }

  getTokens(): AuthTokens | null {
    const raw = localStorage.getItem(this.tokenKey);

    return raw ? (JSON.parse(raw) as AuthTokens) : null;
  }

  isAuthenticated() {
    return !!this.getTokens()?.accessToken;
  }

  private handleAuth(response: AuthResponse) {
    this.storeTokens(response.tokens);
    this.setUser(response.user);
  }

  private setUser(user: User | null) {
    if (user) {
      localStorage.setItem(this.userKey, JSON.stringify(user));
    } else {
      localStorage.removeItem(this.userKey);
    }

    this.user$.next(user);
  }

  private storeTokens(tokens: AuthTokens) {
    localStorage.setItem(this.tokenKey, JSON.stringify(tokens));
  }

  private getStoredUser(): User | null {
    const raw = localStorage.getItem(this.userKey);

    return raw ? (JSON.parse(raw) as User) : null;
  }

  private clearAuth() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);

    this.user$.next(null);
  }
}
