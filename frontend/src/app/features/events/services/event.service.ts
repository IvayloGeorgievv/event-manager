import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Page, PageableParams } from '../../../core/page.model';
import { EventModel } from '../models/event.model';
import { EventFilter, EventRequest } from '../dtos/event.dto';

@Service()
export class EventService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly baseUrl: string = `${environment.apiUrl}/events`;

  // --- Public Facing Methods ---
  public getEvents(filter?: EventFilter, pageable?: PageableParams): Observable<Page<EventModel>> {
    let params: HttpParams = new HttpParams();

    // Apply Filters
    if (filter) {
      if (filter.category) {
        params = params.set('category', filter.category);
      }

      if (filter.city) {
        params = params.set('city', filter.city);
      }

      if (filter.search) {
        params = params.set('search', filter.search);
      }

      if (filter.onlyAvailable !== undefined) {
        params = params.set('onlyAvailable', filter.onlyAvailable);
      }

      if (filter.upcomingOnly !== undefined) {
        params = params.set('upcomingOnly', filter.upcomingOnly);
      }

      if (filter.includeDeleted !== undefined) {
        params = params.set('includeDeleted', filter.includeDeleted);
      }
    }

    // Apply Pagination & Sorting
    if (pageable) {
      if (pageable.page !== undefined) {
        params = params.set('page', pageable.page);
      }

      if (pageable.size !== undefined) {
        params = params.set('size', pageable.size);
      }

      if (pageable.sort) {
        params = params.set('sort', pageable.sort);
      }
    }

    return this.http.get<Page<EventModel>>(this.baseUrl, {params});
  }

  public getEventById(id: string): Observable<EventModel> {
    return this.http.get<EventModel>(`${this.baseUrl}/${id}`);
  }

  // --- Admin Methods ---

  public createEvent(request: EventRequest): Observable<EventModel> {
    return this.http.post<EventModel>(this.baseUrl, request);
  }

  public updateEvent(id: string, request: EventRequest): Observable<EventModel> {
    return this.http.put<EventModel>(`${this.baseUrl}/${id}`, request);
  }

  public uploadEventImage(id: string, file: File): Observable<EventModel> {
    const formData: FormData = new FormData();
    formData.append('file', file);

    return this.http.post<EventModel>(`${this.baseUrl}/${id}/image`, formData);
  }

  public softDeleteEvent(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  public restoreEvent(id: string): Observable<EventModel> {
    return this.http.patch<EventModel>(`${this.baseUrl}/${id}/restore`, {});
  }

  public addPerformerToEvent(eventId: string, performerId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${eventId}/performers/${performerId}`, {});
  }

  public removePerformerFromEvent(eventId: string, performerId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${eventId}/performers/${performerId}`);
  }
}
