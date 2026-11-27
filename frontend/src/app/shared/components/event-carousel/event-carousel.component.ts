import {Component, InputSignal, input, CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {RouterLink} from '@angular/router';
import {EventCardComponent} from '../event-card/event-card.component';
import {EventModel, EventScheduleModel} from '../../../features/events/models/event.model';

@Component({
  imports: [RouterLink, EventCardComponent],
  selector: 'app-event-carousel',
  styleUrl: './event-carousel.component.css',
  templateUrl: './event-carousel.component.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class EventCarouselComponent {
  public readonly title: InputSignal<string> = input.required<string>();
  public readonly category: InputSignal<string> = input.required<string>();
  public readonly events: InputSignal<EventModel[]> = input.required<EventModel[]>();
  public readonly scheduleMap: InputSignal<Record<string, EventScheduleModel | undefined>> = input.required<Record<string, EventScheduleModel | undefined>>();
}
