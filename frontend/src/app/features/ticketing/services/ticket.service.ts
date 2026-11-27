import {inject, Service} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../../../environments/environment';
import {Page, PageableParams} from '../../../core/page.model';
import { BatchTicketPurchaseRequest, TicketRequest, TicketResponse, UserTicketResponse } from '../dtos/ticket.dto';

@Service()
export class TicketService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly baseUrl: string = `${environment.apiUrl}/tickets`;

  public buyTicket(request: TicketRequest): Observable<TicketResponse> {
    return this.http.post<TicketResponse>(this.baseUrl, request);
  }

  public purchaseTicketsBatch(request: BatchTicketPurchaseRequest): Observable<TicketResponse[]> {
    return this.http.post<TicketResponse[]>(`${this.baseUrl}/purchase`, request);
  }

  public getBookedSeatsForSchedule(scheduleId: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/schedule/${scheduleId}/booked-seats`);
  }

  public getMyTickets(pageable?: PageableParams): Observable<Page<UserTicketResponse>> {
    let params: HttpParams = new HttpParams();

    if (pageable?.page !== undefined) {
      params = params.set('page', pageable.page);
    }

    if (pageable?.size !== undefined) {
      params = params.set('size', pageable.size);
    }

    if (pageable?.sort) {
      params = params.set('sort', pageable.sort);
    }

    return this.http.get<Page<UserTicketResponse>>(`${this.baseUrl}/my`, {params});
  }

  public getTicketById(id: string): Observable<TicketResponse> {
    return this.http.get<TicketResponse>(`${this.baseUrl}/${id}`);
  }

  public getTicketsByUser(userId: string, pageable?: PageableParams): Observable<Page<UserTicketResponse>> {
    let params: HttpParams = new HttpParams();

    if (pageable?.page !== undefined) {
      params = params.set('page', pageable.page);
    }

    if (pageable?.size !== undefined) {
      params = params.set('size', pageable.size);
    }

    if (pageable?.sort) {
      params = params.set('sort', pageable.sort);
    }

    return this.http.get<Page<UserTicketResponse>>(`${this.baseUrl}/user/${userId}`, {params});
  }

  public cancelTicket(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  public hardDeleteTicket(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/hard`);
  }
}
