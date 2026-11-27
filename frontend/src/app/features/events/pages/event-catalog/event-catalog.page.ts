import {
  Component, input, InputSignal, computed, signal, effect, WritableSignal, Signal, OnDestroy, inject
} from '@angular/core';
import {RouterLink} from '@angular/router';
import {FormsModule} from '@angular/forms';
import {debounceTime, distinctUntilChanged, forkJoin, map, Subject} from 'rxjs';
import {toSignal} from '@angular/core/rxjs-interop';
import {EventModel, EventScheduleModel} from '../../models/event.model';
import {EventService} from '../../services/event.service';
import {EventScheduleService} from '../../services/event-schedule.service';
import {Page} from '../../../../core/page.model';
import {EventCardComponent} from '../../../../shared/components/event-card/event-card.component';

interface CategoryMetadata {
  title: string;
  description: string;
}

type SortOption = | 'date-asc' | 'date-desc' | 'price-asc' | 'price-desc';

const CATEGORY_DETAILS: Record<string, CategoryMetadata> = {
  theatre: {
    title: 'Theatre Performances',
    description: 'Immerse yourself in live drama, classic plays, and inspiring stage performances.'
  },

  concerts: {
    title: 'Concerts & Live Gigs',
    description: 'Find tickets to live music tours, intimate acoustic sets, and arena festivals.'
  },

  musicals: {
    title: 'Musicals & Opera', description: 'Grand orchestrations, Broadway favorites, and legendary vocal showcases.'
  }
};

@Component({
  imports: [EventCardComponent, RouterLink, FormsModule],
  selector: 'app-event-catalog',
  styleUrl: './event-catalog.page.css',
  templateUrl: './event-catalog.page.html',
})
export class EventCatalogPage implements OnDestroy {
  public readonly category: InputSignal<string> = input.required<string>();
  protected readonly isLoading: WritableSignal<boolean> = signal<boolean>(true);
  protected readonly rawSearchInput: WritableSignal<string> = signal<string>('');
  protected readonly selectedCity: WritableSignal<string> = signal<string>('all');
  protected readonly sortBy: WritableSignal<SortOption> = signal<SortOption>('date-asc');
  protected readonly events: WritableSignal<EventModel[]> = signal<EventModel[]>([]);
  protected readonly scheduleMap: WritableSignal<Record<string, EventScheduleModel | undefined>> = signal<Record<string, EventScheduleModel | undefined>>({});
  protected readonly schedulesMap: WritableSignal<Record<string, EventScheduleModel[]>> = signal<Record<string, EventScheduleModel[]>>({});
  protected readonly availableCities: WritableSignal<string[]> = signal<string[]>([]);
  protected readonly categoryMeta: Signal<CategoryMetadata> = computed<CategoryMetadata>(() => {
    const key: string = this.category().toLowerCase();

    return CATEGORY_DETAILS[key] ?? {
      title: `${key.charAt(0).toUpperCase() + key.slice(1)} Events`,
      description: 'Explore upcoming live events, performances, and tickets.'
    };
  });
  protected readonly hasActiveFilters: Signal<boolean> = computed<boolean>(() => {
    return (this.rawSearchInput().trim() !== '' || this.selectedCity() !== 'all' || this.sortBy() !== 'date-asc');
  });
  protected readonly filteredEvents: Signal<EventModel[]> = computed<EventModel[]>(() => {
    let result: EventModel[] = [...this.events()];
    const city: string = this.selectedCity();

    if (city !== 'all') {
      result = result.filter((event: EventModel): boolean => this.schedulesMap()[event.id]?.some((schedule: EventScheduleModel): boolean => schedule.city === city) ?? false);
    }

    const sortOption: SortOption = this.sortBy();

    result.sort((first: EventModel, second: EventModel): number => {
      const firstSchedule: EventScheduleModel | undefined = this.scheduleMap()[first.id];
      const secondSchedule: EventScheduleModel | undefined = this.scheduleMap()[second.id];

      if (!firstSchedule && !secondSchedule) {
        return 0;
      }

      if (!firstSchedule) {
        return 1;
      }

      if (!secondSchedule) {
        return -1;
      }

      if (sortOption === 'price-asc') {
        return (firstSchedule.startingPrice - secondSchedule.startingPrice);
      }

      if (sortOption === 'price-desc') {
        return (secondSchedule.startingPrice - firstSchedule.startingPrice);
      }

      const firstDate: number = new Date(firstSchedule.dateAndTime).getTime();
      const secondDate: number = new Date(secondSchedule.dateAndTime).getTime();

      if (sortOption === 'date-desc') {
        return secondDate - firstDate;
      }

      return firstDate - secondDate;
    });

    return result;
  });
  private readonly eventService: EventService = inject(EventService);
  private readonly eventScheduleService: EventScheduleService = inject(EventScheduleService);
  private readonly searchSubject: Subject<string> = new Subject<string>();
  protected readonly debouncedSearchQuery: Signal<string> = toSignal(this.searchSubject.pipe(debounceTime(600), distinctUntilChanged()), {initialValue: ''});

  constructor() {
    effect((): void => {
      const backendCategory: string = this.mapToBackendCategory(this.category());
      const searchTerm: string = this.debouncedSearchQuery().trim();
      this.loadEvents(backendCategory, searchTerm);
    }, {allowSignalWrites: true});
  }

  public onSearchChange(term: string): void {
    this.rawSearchInput.set(term);
    this.searchSubject.next(term);
  }

  public resetFilters(): void {
    this.rawSearchInput.set('');
    this.searchSubject.next('');

    this.selectedCity.set('all');
    this.sortBy.set('date-asc');
  }

  public ngOnDestroy(): void {
    this.searchSubject.complete();
  }

  private loadEvents(category: string, search: string): void {
    this.isLoading.set(true);
    this.eventService.getEvents({
      category, search: search || undefined, upcomingOnly: true
    }, {
      page: 0, size: 40, sort: 'createdAt,desc'
    }).subscribe({

      next: (page: Page<EventModel>): void => {
        this.events.set(page.content);
        this.loadSchedules(page.content);
      },

      error: (err: unknown): void => {
        console.error('Failed to fetch catalog events', err);

        this.events.set([]);
        this.scheduleMap.set({});
        this.schedulesMap.set({});
        this.availableCities.set([]);
        this.isLoading.set(false);
      }
    });
  }

  private loadSchedules(events: EventModel[]): void {
    if (events.length === 0) {
      this.scheduleMap.set({});
      this.schedulesMap.set({});
      this.availableCities.set([]);
      this.isLoading.set(false);


      return;
    }

    const requests = events.map((event: EventModel) => this.eventScheduleService
      .getUpcomingSchedulesForEvent(event.id)
      .pipe(map((schedules: EventScheduleModel[]) => ({
        eventId: event.id, schedules
      }))));

    forkJoin(requests).subscribe({
      next: results => {
        const nextSchedules: Record<string, EventScheduleModel | undefined> = {};
        const allSchedules: Record<string, EventScheduleModel[]> = {};
        const cities: Set<string> = new Set<string>();

        for (const result of results) {

          const firstSchedule: EventScheduleModel | undefined = result.schedules[0];
          nextSchedules[result.eventId] = firstSchedule;
          allSchedules[result.eventId] = result.schedules;

          for (const schedule of result.schedules) {
            cities.add(schedule.city);
          }
        }

        this.scheduleMap.set(nextSchedules);
        this.schedulesMap.set(allSchedules);

        this.availableCities.set(Array
          .from(cities)
          .sort());

        this.isLoading.set(false);
      },

      error: (err: unknown): void => {
        console.error('Failed to fetch event schedules', err);

        this.scheduleMap.set({});
        this.schedulesMap.set({});
        this.availableCities.set([]);
        this.isLoading.set(false);
      }
    });
  }

  private mapToBackendCategory(routeCategory: string): string {
    const normalized: string = routeCategory.toLowerCase();

    if (normalized === 'concerts' || normalized === 'concert') {
      return 'CONCERT';
    }

    if (normalized === 'musicals' || normalized === 'musical') {
      return 'MUSICAL';
    }

    return 'THEATRE';
  }
}
