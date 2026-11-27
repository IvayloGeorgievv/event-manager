import { Service, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Venue } from '../models/venue.model';
import { BaseQueryParams, Page, PageableParams } from '../../../core/page.model';
import { VenueRequest } from '../dtos/venue.dto';

@Service()
export class VenueService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly baseUrl: string = `${environment.apiUrl}/venues`;

  public createVenue(request: VenueRequest): Observable<Venue> {
    return this.http.post<Venue>(this.baseUrl, request);
  }

  public getVenueById(id: string): Observable<Venue> {
    return this.http.get<Venue>(`${this.baseUrl}/${id}`);
  }

  public getVenues(query?: BaseQueryParams, pagable?: PageableParams): Observable<Page<Venue>> {
    let params: HttpParams = new HttpParams();

    if (query?.search) {
      params = params.set('search', query.search);
    }
    if (query?.includeDeleted !== undefined) {
      params = params.set('includeDeleted', query.includeDeleted);
    }

    if (pagable?.page !== undefined) {
      params = params.set('page', pagable.page);
    }
    if (pagable?.size !== undefined) {
      params = params.set('size', pagable.size);
    }
    if (pagable?.sort) {
      params = params.set('sort', pagable.sort);
    }

    return this.http.get<Page<Venue>>(this.baseUrl, {params});
  }

  public updateVenue(id: string, request: VenueRequest): Observable<Venue> {
    return this.http.put<Venue>(`${this.baseUrl}/${id}`, request);
  }

  public softDeleteVenue(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  public hardDeleteVenue(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/hard`);
  }

  public restoreVenue(id: string): Observable<Venue> {
    return this.http.patch<Venue>(`${this.baseUrl}/${id}/restore`, {});
  }
}
