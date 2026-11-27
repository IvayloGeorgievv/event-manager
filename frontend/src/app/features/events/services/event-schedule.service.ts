import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { EventScheduleModel } from '../models/event.model';
import { EventScheduleRequest } from '../dtos/event.dto';

@Service()
export class EventScheduleService {
  private http: HttpClient = inject(HttpClient);
  private readonly eventsBaseUrl: string = `${environment.apiUrl}/events`;

  public getSchedulesForEvent(eventId: string): Observable<EventScheduleModel[]> {
    return this.http.get<EventScheduleModel[]>(`${this.eventsBaseUrl}/${eventId}/schedules`);
  }

  public getUpcomingSchedulesForEvent(eventId: string): Observable<EventScheduleModel[]> {
    return this.http.get<EventScheduleModel[]>(`${this.eventsBaseUrl}/${eventId}/schedules/upcoming`);
  }

  public getSchedule(eventId: string, scheduleId: string): Observable<EventScheduleModel> {
    return this.http.get<EventScheduleModel>(`${this.eventsBaseUrl}/${eventId}/schedules/${scheduleId}`);
  }

  public createSchedule(eventId: string, request: EventScheduleRequest): Observable<EventScheduleModel> {
    return this.http.post<EventScheduleModel>(`${this.eventsBaseUrl}/${eventId}/schedules`, request);
  }

  public updateSchedule(eventId: string, scheduleId: string, request: EventScheduleRequest): Observable<EventScheduleModel> {
    return this.http.put<EventScheduleModel>(`${this.eventsBaseUrl}/${eventId}/schedules/${scheduleId}`, request);
  }

  public softDeleteSchedule(eventId: string, scheduleId: string): Observable<void> {
    return this.http.delete<void>(`${this.eventsBaseUrl}/${eventId}/schedules/${scheduleId}`);
  }
}

