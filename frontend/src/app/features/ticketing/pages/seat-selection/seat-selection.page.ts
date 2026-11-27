import { Component, input, InputSignal, computed, signal, WritableSignal, Signal, inject, effect } from '@angular/core';
import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { EventModel, EventScheduleModel } from '../../../events/models/event.model';
import { Seat, SectorConfig, SectorType } from '../../models/seat.model';
import { AuthService } from '../../../auth/services/auth.service';
import { EventService } from '../../../events/services/event.service';
import { EventScheduleService } from '../../../events/services/event-schedule.service';
import { TicketService } from '../../services/ticket.service';

export interface HallRowGroup {
  row: string;
  sector: SectorType;
  seats: Seat[];
}

const SECTORS: SectorConfig[] = [
  { id: 'vip', name: 'VIP Orchestra', rows: ['A', 'B'], seatsPerRow: 14, color: '#f59e0b'},
  { id: 'parterre', name: 'Parterre', rows: ['C', 'D', 'E', 'F'], seatsPerRow: 16, color: '#3b82f6'},
  { id: 'balcony', name: 'Balcony', rows: ['G', 'H', 'I', 'J', 'K'], seatsPerRow: 16, color: '#8b5cf6'}
];

@Component({
  selector: 'app-seat-selection',
  imports: [CurrencyPipe, DatePipe, UpperCasePipe, RouterLink],
  templateUrl: './seat-selection.page.html',
  styleUrl: './seat-selection.page.css'
})
export class SeatSelectionPage {

  private readonly router: Router = inject(Router);
  private readonly eventService: EventService = inject(EventService);
  private readonly eventScheduleService: EventScheduleService = inject(EventScheduleService);
  private readonly ticketService: TicketService = inject(TicketService);
  protected readonly authService: AuthService = inject(AuthService);

  protected readonly sectors: SectorConfig[] = SECTORS;
  protected readonly event: WritableSignal<EventModel | undefined> = signal<EventModel | undefined>(undefined);
  protected readonly schedule: WritableSignal<EventScheduleModel | undefined> = signal<EventScheduleModel | undefined>(undefined);
  protected readonly seatsMap: WritableSignal<Record<string, Seat>> = signal<Record<string, Seat>>({});

  public readonly id: InputSignal<string> = input.required<string>();
  public readonly scheduleId: InputSignal<string> = input<string>('');

  protected readonly rowsList: Signal<HallRowGroup[]> = computed<HallRowGroup[]>(() => {
    const map: Record<string, Seat> = this.seatsMap();
    const rows: HallRowGroup[] = [];

    for (const sector of this.sectors) {

      for (const rowLetter of sector.rows) {
        const rowSeats: Seat[] = [];

        for (let num: number = 1; num <= sector.seatsPerRow; num++) {
          const seatId: string = `${rowLetter}-${num}`;

          if (seatId in map) {
            rowSeats.push(map[seatId]);
          }
        }

        rows.push({
          row: rowLetter, sector: sector.id, seats: rowSeats
        });
      }
    }

    return rows;
  });

  protected readonly selectedSeats: Signal<Seat[]> = computed<Seat[]>(() => {
    return Object
      .values(this.seatsMap())
      .filter((seat: Seat): boolean => seat.status === 'selected');
  });

  protected readonly subtotal: Signal<number> = computed<number>(() => {
    return this.selectedSeats()
      .reduce((sum: number, seat: Seat): number => sum + seat.price, 0);
  });

  protected readonly bookingFee: Signal<number> = computed<number>(() => {
    return this.selectedSeats().length > 0 ? 1.50 : 0;
  });

  protected readonly grandTotal: Signal<number> = computed<number>(() => {
    return (this.subtotal() + this.bookingFee());
  });

  constructor() {

    effect((): void => {
      const eventId: string = this.id();
      const currentScheduleId: string = this.scheduleId();

      if (!eventId) {
        return;
      }

      this.eventService
        .getEventById(eventId)
        .subscribe({

          next: (eventData: EventModel): void => {

            this.event.set(eventData);
          },

          error: (err: unknown): void => {

            console.error('Failed to load event for seat selection:', err);
          }
        });

      if (!currentScheduleId) {
        return;
      }

      this.eventScheduleService
        .getSchedule(eventId, currentScheduleId)
        .subscribe({

          next: (scheduleData: EventScheduleModel): void => {

            this.schedule.set(scheduleData);

            this.loadBookedSeats(scheduleData);
          },

          error: (err: unknown): void => {

            console.error('Failed to load event schedule:', err);
          }
        });

    }, {allowSignalWrites: true});
  }

  public toggleSeat(seat: Seat): void {

    if (seat.status === 'reserved') {
      return;
    }

    this.seatsMap.update((currentMap: Record<string, Seat>): Record<string, Seat> => {

      const currentSeat: Seat = currentMap[seat.id];

      if (!currentSeat || currentSeat.status === 'reserved') {
        return currentMap;
      }

      return {
        ...currentMap,

        [seat.id]: {
          ...currentSeat,

          status: currentSeat.status === 'selected' ? 'available' : 'selected'
        }
      };
    });
  }

  public proceedToCheckout(): void {
    const selected: Seat[] = this.selectedSeats();
    const currentEvent: EventModel | undefined = this.event();
    const currentSchedule: EventScheduleModel | undefined = this.schedule();

    if (selected.length === 0 || !currentEvent || !currentSchedule) {
      return;
    }

    const seatNumbers: string[] = selected.map((seat: Seat): string => seat.id);

    if (!this.authService
      .getCurrentUser()) {
      this.authService.open('login');

      return;
    }

    this.router.navigate(['/event', currentEvent.id, 'checkout'], {
      queryParams: {
        scheduleId: currentSchedule.id,

        seatNumbers: seatNumbers.join(',')
      }
    });
  }

  private loadBookedSeats(schedule: EventScheduleModel): void {

    this.ticketService
      .getBookedSeatsForSchedule(schedule.id)
      .subscribe({
        next: (bookedSeats: string[]): void => {
          this.initializeHallGrid(schedule.startingPrice, new Set<string>(bookedSeats));
        },
        error: (err: unknown): void => {
          console.error('Failed to load booked seats:', err);
        }
      });
  }

  private initializeHallGrid(startingPrice: number, bookedSeatsSet: Set<string>): void {
    const initialMap: Record<string, Seat> = {};

    for (const sector of this.sectors) {

      for (const rowLetter of sector.rows) {

        for (let num: number = 1; num <= sector.seatsPerRow; num++) {
          const seatId: string = `${rowLetter}-${num}`;
          const isReserved: boolean = bookedSeatsSet.has(seatId);

          initialMap[seatId] = {
            id: seatId,
            row: rowLetter,
            number: num,
            sector: sector.id,
            price: this.calculateSeatPrice(startingPrice, rowLetter),
            status: isReserved ? 'reserved' : 'available',
          };
        }
      }
    }
    this.seatsMap.set(initialMap);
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
