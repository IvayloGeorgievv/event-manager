import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from '../../features/auth/services/auth.service';
import { UserProfile } from '../../features/auth/models/user.model';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService: AuthService = inject(AuthService);
  const router: Router = inject(Router);

  const user: UserProfile | null = authService.getCurrentUser();

  if (user && user.role === 'ROLE_ADMIN') {
    return true;
  }

  return router.createUrlTree(['/']);
};
