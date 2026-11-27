import { Service, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { UserProfile } from '../models/user.model';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';

const AUTH_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_PROFILE: 'user_profile',
} as const;


@Service()
export class AuthService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly baseUrl: string = `${environment.apiUrl}/auth`;

  private readonly currentUserSubject: BehaviorSubject<UserProfile | null> = new BehaviorSubject<UserProfile | null>(null);
  readonly currentUser$: Observable<UserProfile | null> = this.currentUserSubject.asObservable();

  // Modal UI State (Managed here so the Header can easily trigger the modal)
  private readonly isModalOpenSignal = signal<boolean>(false);
  private readonly modalModeSignal = signal<'login' | 'register'>('login');

  constructor() {
    this.restoreSession();
  }

  // --- HTTP Methods ---

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/register`, payload).pipe(
      tap((response: AuthResponse): void => this.handleAuthSuccess(response))
    );
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, payload).pipe(
      tap((response: AuthResponse): void => this.handleAuthSuccess(response))
    );
  }

  logout(): void {
    this.http.post(`${this.baseUrl}/logout`, {}).subscribe({
      next: (): void => this.clearSession(),
      error: (): void => this.clearSession()
    });
  }

  refreshToken(payload: { refreshToken: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/refresh-token`, payload);
  }

  // --- Session State ---

  getCurrentUser(): UserProfile | null {
    return this.currentUserSubject.value;
  }

  isAdmin(): boolean {
    return this.currentUserSubject.value?.role === 'ROLE_ADMIN';
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(AUTH_KEYS.ACCESS_TOKEN);
  }

  // --- Modal UI State ---

  isOpen(): boolean {
    return this.isModalOpenSignal();
  }

  mode(): 'login' | 'register' {
    return this.modalModeSignal();
  }

  open(mode: 'login' | 'register' = 'login'): void {
    this.modalModeSignal.set(mode);
    this.isModalOpenSignal.set(true);
  }

  close(): void {
    this.isModalOpenSignal.set(false);
  }

  setMode(mode: 'login' | 'register'): void {
    this.modalModeSignal.set(mode);
  }

  // --- Private Helpers ---

  private handleAuthSuccess(response: AuthResponse): void {
    localStorage.setItem(AUTH_KEYS.ACCESS_TOKEN, response.accessToken);
    localStorage.setItem(AUTH_KEYS.REFRESH_TOKEN, response.refreshToken);

    const userProfile: UserProfile = {
      id: response.id,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
      role: response.role
    };

    localStorage.setItem(AUTH_KEYS.USER_PROFILE, JSON.stringify(userProfile));
    this.currentUserSubject.next(userProfile);
  }

  private clearSession(): void {
    localStorage.removeItem(AUTH_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(AUTH_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(AUTH_KEYS.USER_PROFILE);
    this.currentUserSubject.next(null);
  }

  private restoreSession(): void {
    const profileJson: string | null = localStorage.getItem(AUTH_KEYS.USER_PROFILE);
    const token: string | null = localStorage.getItem(AUTH_KEYS.ACCESS_TOKEN);

    if (profileJson && token) {
      try {
        this.currentUserSubject.next(JSON.parse(profileJson));
      } catch {
        this.clearSession();
      }
    } else {
      this.clearSession();
    }
  }
}
