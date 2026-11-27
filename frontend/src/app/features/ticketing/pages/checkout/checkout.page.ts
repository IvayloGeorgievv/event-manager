import { Component, input, InputSignal, computed, signal, WritableSignal, Signal, inject, effect } from '@angular/core';
import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { EventModel, EventScheduleModel } from '../../../events/models/event.model';
import { Seat, SectorType } from '../../models/seat.model';
import { EventService } from '../../../events/services/event.service';
import { EventScheduleService } from '../../../events/services/event-schedule.service';
import { TicketService } from '../../services/ticket.service';
import { AuthService } from '../../../auth/services/auth.service';
import { UserProfile } from '../../../auth/models/user.model';

@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, DatePipe, UpperCasePipe, RouterLink, FormsModule],
  templateUrl: './checkout.page.html',
  styleUrl: './checkout.page.css'
})
export class CheckoutPage {

  private readonly router: Router = inject(Router);
  private readonly eventService: EventService = inject(EventService);
  private readonly eventScheduleService: EventScheduleService = inject(EventScheduleService);
  private readonly ticketService: TicketService = inject(TicketService);
  protected readonly authService: AuthService = inject(AuthService);

  public readonly id: InputSignal<string> = input.required<string>();
  public readonly scheduleId: InputSignal<string> = input<string>('');
  public readonly seatNumbers: InputSignal<string> = input<string>('');

  protected readonly event: WritableSignal<EventModel | undefined> = signal<EventModel | undefined>(undefined);
  protected readonly schedule: WritableSignal<EventScheduleModel | undefined> = signal<EventScheduleModel | undefined>(undefined);
  protected readonly isProcessing: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly isOrderConfirmed: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly orderReference: WritableSignal<string> = signal<string>('');
  protected readonly errorMessage: WritableSignal<string> = signal<string>('');
  protected firstName: string = '';
  protected lastName: string = '';
  protected email: string = '';
  protected phoneNumber: string = '';
  protected address: string = '';
  protected postalCode: string = '';

  // Payment Form State
  protected cardHolder: string = '';
  protected cardNumber: string = '';
  protected expiryDate: string = '';
  protected cvv: string = '';

  protected readonly selectedSeatsList: Signal<Seat[]> = computed<Seat[]>(() => {
    const rawSeats: string = (this.seatNumbers() || '').trim();
    const currentSchedule: EventScheduleModel | undefined = this.schedule();

    if (rawSeats === '' || !currentSchedule) {
      return [];
    }

    const codes: string[] = rawSeats
      .split(',')
      .filter((code: string): boolean => code.includes('-'));

    return codes.map((code: string): Seat => {

      const parts: string[] = code.split('-');
      const rowLetter: string = parts[0] ?? 'A';
      const seatNum: number = Number(parts[1]) || 1;

      return {
        id: code,
        row: rowLetter,
        number: seatNum,
        sector: this.getSectorForRow(rowLetter),
        price: this.calculateSeatPrice(currentSchedule.startingPrice, rowLetter),
        status: 'selected'
      };
    });
  });

  protected readonly subtotal: Signal<number> = computed<number>(() => {
    return this.selectedSeatsList()
      .reduce((sum: number, seat: Seat): number => sum + seat.price, 0);
  });

  protected readonly bookingFee: Signal<number> = computed<number>(() => {
    return this.selectedSeatsList().length > 0 ? 1.50 : 0;
  });

  protected readonly grandTotal: Signal<number> = computed<number>(() => {
    return (this.subtotal() + this.bookingFee());
  });


  constructor() {

    effect((): void => {
      const user: UserProfile | null = this.authService
        .getCurrentUser();

      if (user) {
        this.email = user.email;

        this.firstName = user.firstName;

        this.lastName = user.lastName;
      }

    }, {allowSignalWrites: true});

    effect((): void => {
      const eventId: string = this.id();
      const currentScheduleId: string = this.scheduleId();

      if (!eventId) {
        return;
      }

      this.eventService
        .getEventById(eventId)
        .subscribe({

          next: (data: EventModel): void => {

            this.event.set(data);
          },

          error: (err: unknown): void => {

            console.error('Failed to load event for checkout:', err);
          }
        });

      if (!currentScheduleId) {
        return;
      }

      this.eventScheduleService
        .getSchedule(eventId, currentScheduleId)
        .subscribe({

          next: (data: EventScheduleModel): void => {

            this.schedule.set(data);
          },

          error: (err: unknown): void => {

            console.error('Failed to load schedule for checkout:', err);
          }
        });

    }, {allowSignalWrites: true});
  }

  public onSubmitPayment(): void {
    this.errorMessage.set('');

    if (!this.firstName.trim() || !this.email.trim() || !this.phoneNumber.trim()) {
      this.errorMessage.set('Please fill in all required contact details.');

      return;
    }

    if (!this.cardHolder.trim() || !this.cardNumber.trim() || !this.expiryDate.trim() || !this.cvv.trim()) {
      this.errorMessage.set('Please complete all payment card fields.');

      return;
    }

    const seats: Seat[] = this.selectedSeatsList();
    const currentSchedule: EventScheduleModel | undefined = this.schedule();

    if (seats.length === 0 || !currentSchedule) {
      this.errorMessage.set('No seats selected for checkout or schedule missing.');

      return;
    }

    this.isProcessing.set(true);
    const seatNumbers: string[] = seats.map((seat: Seat): string => seat.id);

    this.ticketService
      .purchaseTicketsBatch({
        scheduleId: currentSchedule.id,
        seatNumbers,
        phoneNumber: this.phoneNumber.trim(),
        address: this.address.trim() || undefined,
        postalCode: this.postalCode.trim() || undefined
      })
      .subscribe({
        next: response => {
          const orderRef: string = response.length > 0 ? response[0]
            .id
            .substring(0, 8)
            .toUpperCase() : 'CONFIRMED';

          this.orderReference.set(orderRef);
          this.isProcessing.set(false);
          this.isOrderConfirmed.set(true);
        },

        error: (err: unknown): void => {
          this.isProcessing.set(false);
          this.errorMessage.set('Payment failed or seats are no longer available. Please try again.');
          console.error('Checkout error:', err);
        }
      });
  }

  public backToHome(): void {
    this.router.navigate(['/']);
  }

  private getSectorForRow(row: string): SectorType {
    if (row === 'A' || row === 'B') {
      return 'vip';
    }

    if (row >= 'C' && row <= 'F') {
      return 'parterre';
    }

    return 'balcony';
  }

  private calculateSeatPrice(startingPrice: number, row: string): number {
    let multiplier: number = 1;

    if (row === 'A' || row === 'B') {
      multiplier = 1.50;
    } else if (row >= 'C' && row <= 'F') {
      multiplier = 1.20;
    }

    return Math.round(startingPrice * multiplier * 100) / 100;
  }
}
