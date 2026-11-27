import { Component, inject, signal, WritableSignal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EventService } from '../../../events/services/event.service';
import { PerformerService } from '../../../events/services/performer.service';
import { EventCategory, EventModel } from '../../../events/models/event.model';
import { Performer } from '../../../events/models/performer.model';
import { EventRequest } from '../../../events/dtos/event.dto';
import { Page } from '../../../../core/page.model';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-events',
  styleUrl: '../admin-shared.css',
  templateUrl: './admin-events.page.html',
})
export class AdminEventsPage implements OnInit {
  private readonly eventService: EventService = inject(EventService);
  private readonly performerService: PerformerService = inject(PerformerService);
  private readonly router: Router = inject(Router);

  protected readonly events: WritableSignal<EventModel[]> = signal<EventModel[]>([]);
  protected readonly performers: WritableSignal<Performer[]> = signal<Performer[]>([]);
  protected readonly isEditing: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly editingId: WritableSignal<string | null> = signal<string | null>(null);
  protected readonly errorMessage: WritableSignal<string> = signal<string>('');
  protected readonly searchQuery: WritableSignal<string> = signal<string>('');

  protected title: string = '';
  protected category: EventCategory = 'THEATRE';
  protected imageUrl: string = '';
  protected description: string = '';
  protected selectedPerformerIds: string[] = [];

  public ngOnInit(): void {
    this.loadEvents();
    this.loadPerformers();
  }

  public loadEvents(): void {
    const search: string = this.searchQuery().trim();
    const filter = search ? {search} : undefined;

    this.eventService.getEvents(filter).subscribe({
      next: (page: Page<EventModel>): void => {
        this.events.set(page.content);
      }, error: (err: unknown): void => {
        console.error('Failed to load events:', err);
      }
    });
  }

  public loadPerformers(): void {
    this.performerService.getPerformers().subscribe({
      next: (page: Page<Performer>): void => {
        this.performers.set(page.content);
      }, error: (err: unknown): void => {
        console.error('Failed to load performers:', err);
      }
    });
  }

  public onSearchChange(event: Event): void {
    const value: string = (event.target as HTMLInputElement).value;

    this.searchQuery.set(value);
    this.loadEvents();
  }

  public onSubmit(): void {
    if (!this.title.trim()) {
      this.errorMessage.set('Please provide an event title.');
      return;
    }

    const request: EventRequest = {
      title: this.title.trim(),
      category: this.category,
      description: this.description.trim() || undefined,
      imageUrl: this.imageUrl.trim() || undefined,
      performerIds: this.selectedPerformerIds
    };

    if (this.isEditing() && this.editingId()) {
      this.eventService.updateEvent(this.editingId()!, request).subscribe({
        next: (): void => {
          this.resetForm();
          this.loadEvents();
        }, error: (err: any): void => {
          this.errorMessage.set(err.error?.message || 'Failed to update event');
        }
      });

      return;
    }

    this.eventService.createEvent(request).subscribe({
      next: (): void => {
        this.resetForm();
        this.loadEvents();
      }, error: (err: any): void => {
        this.errorMessage.set(err.error?.message || 'Failed to create event');
      }
    });
  }

  public editEvent(event: EventModel): void {
    this.isEditing.set(true);
    this.editingId.set(event.id);

    this.title = event.title;
    this.category = event.category;
    this.imageUrl = event.imageUrl || '';
    this.description = event.description || '';

    this.selectedPerformerIds = this.performers()
      .filter((performer: Performer): boolean => event.performerNames.includes(performer.name))
      .map((performer: Performer): string => performer.id);

    this.errorMessage.set('');
  }

  public manageSchedules(event: EventModel): void {
    this.router.navigate(['/admin/events', event.id, 'schedules']);
  }

  public deleteEvent(id: string): void {
    if (!confirm('Are you sure you want to delete this event?')) {
      return;
    }

    this.eventService.softDeleteEvent(id).subscribe({
      next: (): void => {
        this.loadEvents();
      }, error: (err: any): void => {
        this.errorMessage.set(err.error?.message || 'Failed to delete event');
      }
    });
  }

  public resetForm(): void {
    this.isEditing.set(false);
    this.editingId.set(null);

    this.title = '';
    this.category = 'THEATRE';
    this.imageUrl = '';
    this.description = '';
    this.selectedPerformerIds = [];

    this.errorMessage.set('');
  }
}
