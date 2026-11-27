import {Component, signal, inject, WritableSignal, OnInit} from '@angular/core';
import {HeroBannerComponent} from '../../shared/components/hero-banner/hero-banner.component';
import {BannerSlide} from '../../shared/models/banner.model';
import {EventCarouselComponent} from '../../shared/components/event-carousel/event-carousel.component';
import {EventModel, EventScheduleModel} from '../events/models/event.model';
import {EventService} from '../events/services/event.service';
import {EventScheduleService} from '../events/services/event-schedule.service';
import {Page} from '../../core/page.model';
import {DatePipe} from '@angular/common';
import {forkJoin, map} from 'rxjs';

@Component({
  imports: [HeroBannerComponent, EventCarouselComponent],
  providers: [DatePipe],
  selector: 'app-home',
  styleUrl: './home.page.css',
  templateUrl: './home.page.html',
})
export class HomePage implements OnInit {
  protected heroSlides: WritableSignal<BannerSlide[]> = signal([]);
  protected readonly theatreEvents: WritableSignal<EventModel[]> = signal([]);
  protected readonly concertEvents: WritableSignal<EventModel[]> = signal([]);
  protected readonly musicalEvents: WritableSignal<EventModel[]> = signal([]);

  protected readonly theatreScheduleMap: WritableSignal<Record<string, EventScheduleModel | undefined>> = signal<Record<string, EventScheduleModel | undefined>>({});
  protected readonly concertScheduleMap: WritableSignal<Record<string, EventScheduleModel | undefined>> = signal<Record<string, EventScheduleModel | undefined>>({});
  protected readonly musicalScheduleMap: WritableSignal<Record<string, EventScheduleModel | undefined>> = signal<Record<string, EventScheduleModel | undefined>>({});

  private readonly eventService: EventService = inject(EventService);
  private readonly eventScheduleService: EventScheduleService = inject(EventScheduleService);
  private readonly datePipe: DatePipe = inject(DatePipe);

  ngOnInit(): void {
    this.loadFeaturedEvents();
    this.loadCategory('THEATRE', this.theatreEvents, this.theatreScheduleMap);
    this.loadCategory('CONCERT', this.concertEvents, this.concertScheduleMap);
    this.loadCategory('MUSICAL', this.musicalEvents, this.musicalScheduleMap);
  }

  public onHeroCtaClick(message: string): void {
    console.log(message);
  }

  private loadFeaturedEvents(): void {
    this.eventService.getEvents({upcomingOnly: true}, {page: 0, size: 4, sort: 'createdAt,desc'}).subscribe({
      next: (page: Page<EventModel>): void => {
        if (page.content.length === 0) {
          this.heroSlides.set([]);
          return;
        }

        const requests = page.content.map((event: EventModel) => this.eventScheduleService
          .getUpcomingSchedulesForEvent(event.id)
          .pipe(map((schedules: EventScheduleModel[]) => ({
            event, schedule: schedules[0]
          }))));

        forkJoin(requests).subscribe({
          next: results => {
            const slides: BannerSlide[] = results
              .filter(result => result.schedule !== undefined)
              .map(result => {
                const event: EventModel = result.event;
                const schedule: EventScheduleModel = result.schedule!;

                return {
                  id: event.id,
                  category: event.category,
                  headline: event.title,
                  subHeadline: event.description || 'Join us for this spectacular event!',
                  dateLocation: `${this.datePipe.transform(schedule.dateAndTime, 'MMMM dd')} • ${schedule.venueName}, ${schedule.city}`,
                  backgroundImage: event.imageUrl || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1920&q=80',
                  ctaText: 'Get Tickets'
                };
              });

            this.heroSlides.set(slides);
          },

          error: (err: unknown): void => {
            console.error('Failed to load featured schedules:', err);
          }
        });
      },

      error: (err: unknown): void => {
        console.error('Failed to load featured events:', err);
      }
    });
  }

  private loadCategory(backendCategory: string, targetSignal: WritableSignal<EventModel[]>, scheduleTarget: WritableSignal<Record<string, EventScheduleModel | undefined>>): void {
    this.eventService.getEvents({
      category: backendCategory, upcomingOnly: true
    }, {
      page: 0, size: 10, sort: 'createdAt,desc'
    }).subscribe({
      next: (page: Page<EventModel>): void => {
        targetSignal.set(page.content);

        if (page.content.length === 0) {
          scheduleTarget.set({});
          return;
        }

        const requests = page.content.map((event: EventModel) => this.eventScheduleService
          .getUpcomingSchedulesForEvent(event.id)
          .pipe(map((schedules: EventScheduleModel[]) => ({
            eventId: event.id, schedule: schedules[0]
          }))));

        forkJoin(requests).subscribe({
          next: results => {
            const scheduleMap: Record<string, EventScheduleModel | undefined> = {};

            for (const result of results) {
              scheduleMap[result.eventId] = result.schedule;
            }

            scheduleTarget.set(scheduleMap);
          },

          error: (err: unknown): void => {
            console.error(`Failed to load ${backendCategory} schedules:`, err);

            scheduleTarget.set({});
          }
        });
      },

      error: (err: unknown): void => {
        console.error(`Failed to load ${backendCategory} events:`, err);
      }
    });
  }
}
