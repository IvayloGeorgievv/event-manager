import { Component, WritableSignal, signal, inject, computed, Signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs/operators';
import { AuthService } from '../../../features/auth/services/auth.service';
import { UserProfile } from '../../../features/auth/models/user.model';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.component.css',
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  protected readonly authService: AuthService = inject(AuthService);
  private readonly router: Router = inject(Router);

  protected readonly isDarkMode: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly isMobileMenuOpen: WritableSignal<boolean> = signal<boolean>(false);

  public readonly currentUser: Signal<UserProfile | null> = toSignal(
    this.authService.currentUser$,
    { initialValue: this.authService.getCurrentUser() }
  );

  private readonly currentUrl: Signal<string> = toSignal(
    this.router.events.pipe(
      filter((event: unknown): event is NavigationEnd => event instanceof NavigationEnd),
      map((event: NavigationEnd): string => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  protected readonly isAdminRoute: Signal<boolean> = computed<boolean>((): boolean => {
    return this.currentUrl().startsWith('/admin');
  });

  protected readonly isAdminUser: Signal<boolean> = computed<boolean>((): boolean => {
    return this.currentUser()?.role === 'ROLE_ADMIN';
  });

  public toggleAdminView(): void {
    if (this.isAdminRoute()) {
      this.router.navigate(['/']);
    } else {
      this.router.navigate(['/admin']);
    }
  }

  public toggleTheme(): void {
    this.isDarkMode.update((current: boolean) => !current);
    document.body.classList.toggle(`dark-mode`);
  }

  public toggleMobileMenu(): void {
    this.isMobileMenuOpen.update(v => !v);
  }

  public onLogout(): void {
    this.authService.logout();

    const currentUrl: string = this.router.url;

    if (currentUrl.includes('/admin') || currentUrl.includes('/my-tickets') || currentUrl.includes('/checkout')) {
      this.router.navigate(['/']);
    }
  }
}
