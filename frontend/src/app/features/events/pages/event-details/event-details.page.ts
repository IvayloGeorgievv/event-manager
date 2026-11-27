import { Component, input, InputSignal, computed, signal, WritableSignal, Signal, inject, effect } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { EventModel, EventScheduleModel } from '../../models/event.model';
import { AuthService } from '../../../auth/services/auth.service';
import { EventService } from '../../services/event.service';
import { EventScheduleService } from '../../services/event-schedule.service';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-event-details',
  styleUrl: './event-details.page.css',
  templateUrl: './event-details.page.html',
})
export class EventDetailsPage {
  private readonly router: Router = inject(Router);
  private readonly eventService: EventService = inject(EventService);
  private readonly eventScheduleService: EventScheduleService = inject(EventScheduleService);
  protected readonly authService: AuthService = inject(AuthService);

  protected readonly event: WritableSignal<EventModel | undefined> = signal<EventModel | undefined>(undefined);
  protected readonly schedules: WritableSignal<EventScheduleModel[]> = signal<EventScheduleModel[]>([]);
  protected readonly selectedCity: WritableSignal<string> = signal<string>('');
  protected readonly primarySchedule: Signal<EventScheduleModel | undefined> = computed<EventScheduleModel | undefined>(() => this.schedules()[0]);

  public readonly id: InputSignal<string> = input.required<string>();

  protected readonly cities: Signal<string[]> = computed<string[]>(() => {
    const citySet: Set<string> = new Set<string>();

    for (const schedule of this.schedules()) {
      citySet.add(schedule.city);
    }

    return Array
      .from(citySet)
      .sort();
  });

  protected readonly filteredSchedules: Signal<EventScheduleModel[]> = computed<EventScheduleModel[]>(() => {
    const city: string = this.selectedCity();

    if (!city) {
      return this.schedules();
    }

    return this.schedules().filter((schedule: EventScheduleModel): boolean => schedule.city
      .toLowerCase() === city.toLowerCase());
  });

  constructor() {
    effect((): void => {
      const eventId: string = this.id();

      if (!eventId) {
        return;
      }

      this.loadEvent(eventId);
      this.loadSchedules(eventId);

    }, {allowSignalWrites: true});
  }

  public selectCity(cityName: string): void {
    this.selectedCity.set(cityName);
  }

  public onSelectSeatsClick(schedule: EventScheduleModel): void {
    const currentEvent: EventModel | undefined = this.event();

    if (!currentEvent) {
      return;
    }

    if (!this.authService.getCurrentUser()) {
      this.authService.open('login');
      return;
    }

    this.router.navigate(['/event', currentEvent.id, 'seat-selection'], {
      queryParams: {
        scheduleId: schedule.id
      }
    });
  }

  private loadEvent(eventId: string): void {
    this.eventService
      .getEventById(eventId)
      .subscribe({

        next: (data: EventModel): void => {
          this.event.set(data);
        },

        error: (err: unknown): void => {
          console.error('Failed to load event details:', err);
          this.event.set(undefined);
        }
      });
  }

  private loadSchedules(eventId: string): void {

    this.eventScheduleService
      .getUpcomingSchedulesForEvent(eventId)
      .subscribe({

        next: (data: EventScheduleModel[]): void => {
          this.schedules.set(data);

          if (data.length > 0 && !this.selectedCity()) {
            this.selectedCity.set(data[0].city);
          }
        },

        error: (err: unknown): void => {
          console.error('Failed to load event schedules:', err);
          this.schedules.set([]);
        }
      });
  }
}
