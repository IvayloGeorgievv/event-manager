import {BaseEntity} from '../../../core/base-entity.model';

export type EventCategory = 'THEATRE' | 'CONCERT' | 'MUSICAL';

export interface EventModel extends BaseEntity {
  title: string;
  category: EventCategory;
  description?: string;
  imageUrl?: string;
  performerNames: string[];
}

export interface EventScheduleModel {
  id: string;

  eventId: string;
  eventTitle: string;

  venueId: string;
  venueName: string;
  city: string;
  venueAddress: string;
  venueCapacity: number;

  dateAndTime: string;
  startingPrice: number;

  soldTickets: number;
  availableSeats: number;
}
