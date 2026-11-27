import { Component, inject, input, InputSignal, OnInit, signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EventService } from '../../../events/services/event.service';
import { EventScheduleService } from '../../../events/services/event-schedule.service';
import { VenueService } from '../../../ticketing/services/venue.service';
import { EventModel, EventScheduleModel } from '../../../events/models/event.model';
import { Venue } from '../../../ticketing/models/venue.model';
import { EventScheduleRequest } from '../../../events/dtos/event.dto';
import { Page } from '../../../../core/page.model';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-event-schedules',
  styleUrl: '../admin-shared.css',
  templateUrl: './admin-event-schedules.page.html',
})
export class AdminEventSchedulesPage implements OnInit {
  private readonly eventService: EventService = inject(EventService);
  private readonly eventScheduleService: EventScheduleService = inject(EventScheduleService);
  private readonly venueService: VenueService = inject(VenueService);
  private readonly router: Router = inject(Router);

  public readonly eventId: InputSignal<string> = input.required<string>();
  protected readonly event: WritableSignal<EventModel | undefined> = signal<EventModel | undefined>(undefined);
  protected readonly schedules: WritableSignal<EventScheduleModel[]> = signal<EventScheduleModel[]>([]);
  protected readonly venues: WritableSignal<Venue[]> = signal<Venue[]>([]);
  protected readonly isEditing: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly editingScheduleId: WritableSignal<string | null> = signal<string | null>(null);
  protected readonly errorMessage: WritableSignal<string> = signal<string>('');

  protected venueId: string = '';
  protected dateAndTime: string = '';
  protected startingPrice: number = 15.00;

  public ngOnInit(): void {
    this.loadEvent();
    this.loadSchedules();
    this.loadVenues();
  }

  public loadEvent(): void {
    this.eventService
      .getEventById(this.eventId())
      .subscribe({
        next: (event: EventModel): void => {
          this.event.set(event);
        }, error: (err: unknown): void => {
          console.error('Failed to load event:', err);
        }
      });
  }

  public loadSchedules(): void {
    this.eventScheduleService
      .getSchedulesForEvent(this.eventId())
      .subscribe({
        next: (schedules: EventScheduleModel[]): void => {
          this.schedules.set(schedules);
        }, error: (err: unknown): void => {
          console.error('Failed to load schedules:', err);
        }
      });
  }

  public loadVenues(): void {
    this.venueService
      .getVenues()
      .subscribe({
        next: (page: Page<Venue>): void => {

          this.venues.set(page.content);

          if (page.content.length > 0 && !this.venueId) {
            this.venueId = page.content[0].id;
          }
        },

        error: (err: unknown): void => {
          console.error('Failed to load venues:', err);
        }
      });
  }

  public onSubmit(): void {
    if (!this.venueId || !this.dateAndTime || this.startingPrice <= 0) {
      this.errorMessage.set('Please provide a venue, future date and valid starting price.');

      return;
    }

    const request: EventScheduleRequest = {
      venueId: this.venueId,
      dateAndTime: this.dateAndTime,
      startingPrice: Number(this.startingPrice)
    };

    if (this.isEditing() && this.editingScheduleId()) {
      this.eventScheduleService
        .updateSchedule(this.eventId(), this.editingScheduleId()!, request)
        .subscribe({

          next: (): void => {
            this.resetForm();
            this.loadSchedules();
          },

          error: (err: any): void => {
            this.errorMessage.set(err.error?.message || 'Failed to update schedule');
          }
        });

      return;
    }

    this.eventScheduleService
      .createSchedule(this.eventId(), request)
      .subscribe({

        next: (): void => {
          this.resetForm();
          this.loadSchedules();
        },

        error: (err: any): void => {
          this.errorMessage.set(err.error?.message || 'Failed to create schedule');
        }
      });
  }

  public editSchedule(schedule: EventScheduleModel): void {
    this.isEditing.set(true);
    this.editingScheduleId.set(schedule.id);
    this.venueId = schedule.venueId;
    this.dateAndTime = schedule.dateAndTime
      .substring(0, 16);
    this.startingPrice = schedule.startingPrice;
    this.errorMessage.set('');
  }

  public deleteSchedule(scheduleId: string): void {
    if (!confirm('Are you sure you want to cancel this schedule? Existing active tickets will also be canceled.')) {
      return;
    }

    this.eventScheduleService
      .softDeleteSchedule(this.eventId(), scheduleId)
      .subscribe({

        next: (): void => {
          this.loadSchedules();
        },

        error: (err: any): void => {
          this.errorMessage.set(err.error?.message || 'Failed to delete schedule');
        }
      });
  }

  public resetForm(): void {
    this.isEditing.set(false);
    this.editingScheduleId.set(null);

    if (this.venues().length > 0) {
      this.venueId = this.venues()[0].id;
    } else {
      this.venueId = '';
    }

    this.dateAndTime = '';
    this.startingPrice = 15.00;
    this.errorMessage.set('');
  }

  public backToEvents(): void {
    this.router.navigate(['/admin/events']);
  }
}
