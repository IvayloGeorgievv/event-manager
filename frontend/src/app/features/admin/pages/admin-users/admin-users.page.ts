import { Component, inject, signal, WritableSignal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../auth/services/user.service';
import { UserProfile, UserRole } from '../../../auth/models/user.model';
import { Page } from '../../../../core/page.model';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-users',
  styleUrl: '../admin-shared.css',
  templateUrl: './admin-users.page.html',
})
export class AdminUsersPage implements OnInit {
  private readonly userService: UserService = inject(UserService);

  protected readonly users: WritableSignal<UserProfile[]> = signal<UserProfile[]>([]);
  protected readonly searchQuery: WritableSignal<string> = signal<string>('');
  protected readonly errorMessage: WritableSignal<string> = signal<string>('');

  public ngOnInit(): void {
    this.loadUsers();
  }

  public loadUsers(): void {
    const search: string = this.searchQuery().trim();
    const query = search ? { search } : undefined;

    this.userService.getUsers(query).subscribe({
      next: (page: Page<UserProfile>): void => this.users.set(page.content),
      error: (err: any): void => {
        console.error('Failed to load users:', err);
        this.errorMessage.set('Failed to load user accounts.');
      }
    });
  }

  public onSearchChange(event: Event): void {
    const val: string = (event.target as HTMLInputElement).value;
    this.searchQuery.set(val);
    this.loadUsers();
  }

  public toggleUserRole(user: UserProfile): void {
    const newRole: UserRole = user.role === 'ROLE_ADMIN' ? 'ROLE_USER' : 'ROLE_ADMIN';

    if (confirm(`Are you sure you want to change ${user.firstName}'s role to ${newRole}?`)) {
      this.userService.updateUserRole(user.id, newRole).subscribe({
        next: () => this.loadUsers(),
        error: (err: any) => alert(err.error?.message || 'Failed to update user role')
      });
    }
  }

  public deleteUser(user: UserProfile): void {
    if (confirm(`Are you sure you want to deactivate ${user.firstName} ${user.lastName}?`)) {
      this.userService.softDeleteUser(user.id).subscribe({
        next: () => this.loadUsers(),
        error: (err: any) => alert(err.error?.message || 'Failed to deactivate user')
      });
    }
  }
}
