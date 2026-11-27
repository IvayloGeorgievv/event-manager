import { Component, inject, signal, WritableSignal, OnInit } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe, UpperCasePipe } from '@angular/common';
import { TicketService } from '../../services/ticket.service';
import { UserTicketResponse } from '../../dtos/ticket.dto';
import { Page } from '../../../../core/page.model';

@Component({
  imports: [CommonModule, DatePipe, CurrencyPipe, UpperCasePipe],
  selector: 'app-my-tickets',
  styleUrl: './my-tickets.page.css',
  templateUrl: './my-tickets.page.html',
})
export class MyTicketsPage implements OnInit {

  private readonly ticketService: TicketService = inject(TicketService);
  protected readonly tickets: WritableSignal<UserTicketResponse[]> = signal<UserTicketResponse[]>([]);
  protected readonly isLoading: WritableSignal<boolean> = signal<boolean>(true);

  public ngOnInit(): void {
    this.ticketService
      .getMyTickets({
        size: 50, sort: 'createdAt,desc'
      })
      .subscribe({

        next: (page: Page<UserTicketResponse>): void => {
          this.tickets.set(page.content);
          this.isLoading.set(false);
        },

        error: (err: unknown): void => {
          console.error('Failed to load tickets.', err);
          this.isLoading.set(false);
        }
      });
  }

  public getQrCodeUrl(ticketId: string): string {
    return ('https://api.qrserver.com/v1/create-qr-code/' + '?size=150x150&data=' + encodeURIComponent(ticketId));
  }
}
