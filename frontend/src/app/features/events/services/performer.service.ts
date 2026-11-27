import { Service, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Performer } from '../models/performer.model';
import { BaseQueryParams, Page, PageableParams } from '../../../core/page.model';
import { PerformerRequest } from '../dtos/performer.dto';

@Service()
export class PerformerService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly baseUrl: string = `${environment.apiUrl}/performers`;

  public createPerformer(request: PerformerRequest): Observable<Performer> {
    return this.http.post<Performer>(this.baseUrl, request);
  }

  public getPerformerById(id: string): Observable<Performer> {
    return this.http.get<Performer>(`${this.baseUrl}/${id}`);
  }

  public getPerformers(query?: BaseQueryParams, pageable?: PageableParams): Observable<Page<Performer>> {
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

    return this.http.get<Page<Performer>>(this.baseUrl, { params });
  }

  public updatePerformer(id: string, request: PerformerRequest): Observable<Performer> {
    return this.http.put<Performer>(`${this.baseUrl}/${id}`, request);
  }

  public softDeletePerformer(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  public hardDeletePerformer(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/hard`);
  }

  public restorePerformer(id: string): Observable<Performer> {
    return this.http.patch<Performer>(`${this.baseUrl}/${id}/restore`, {});
  }
}
