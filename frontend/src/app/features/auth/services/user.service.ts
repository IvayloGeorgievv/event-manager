import { Service, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { UserProfile, UserRole } from '../models/user.model';
import { Page } from '../../../core/page.model';

export interface UserRequest {
  firstName: string;
  lastName: string;
  email: string;
}

export interface UserQueryParams {
  search?: string;
  includeDeleted?: boolean;
}

export interface PageableParams {
  page?: number;
  size?: number;
  sort?: string;
}

@Service()
export class UserService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly baseUrl: string = `${environment.apiUrl}/users`;

  public getUserById(id: string): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.baseUrl}/${id}`);
  }

  public getUsers(query?: UserQueryParams, pageable?: PageableParams): Observable<Page<UserProfile>> {
    let params: HttpParams = new HttpParams();
    if (query?.search) {
      params = params.set('search', query.search);
    }
    if (query?.includeDeleted !== undefined) {
      params = params.set('includeDeleted', query.includeDeleted);
    }
    if (pageable?.page !== undefined) {
      params = params.set('page', pageable.page);
    }
    if (pageable?.size !== undefined) {
      params = params.set('size', pageable.size);
    }
    if (pageable?.sort) {
      params = params.set('sort', pageable.sort);
    }

    return this.http.get<Page<UserProfile>>(this.baseUrl, { params });
  }

  public updateUser(id: string, request: UserRequest): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.baseUrl}/${id}`, request);
  }

  public updateUserRole(id: string, role: UserRole): Observable<UserProfile> {
    const params = new HttpParams().set('role', role);
    return this.http.patch<UserProfile>(`${this.baseUrl}/${id}/role`, {}, { params });
  }

  public softDeleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  public hardDeleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/hard`);
  }

  public restoreUser(id: string): Observable<UserProfile> {
    return this.http.patch<UserProfile>(`${this.baseUrl}/${id}/restore`, {});
  }
}
