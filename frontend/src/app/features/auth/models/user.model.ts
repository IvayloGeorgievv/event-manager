import { BaseEntity } from '../../../core/base-entity.model';

export type UserRole = 'ROLE_USER' | 'ROLE_ADMIN';

export interface UserProfile extends BaseEntity {
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phoneNumber?: string;
  address?: string;
  postalCode?: string;
}
