import { Component, input, InputSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { EventModel, EventScheduleModel } from '../../../features/events/models/event.model';

@Component({
  imports: [RouterLink, CurrencyPipe, DatePipe],
  selector: 'app-event-card',
  styleUrl: './event-card.component.css',
  templateUrl: './event-card.component.html',
})
export class EventCardComponent {

  public readonly event: InputSignal<EventModel> = input.required<EventModel>();

  public readonly schedule: InputSignal<EventScheduleModel | undefined> = input<EventScheduleModel | undefined>(undefined);
}
