import {BaseQueryParams} from '../../../core/page.model';
import { EventCategory } from '../models/event.model';

export interface EventFilter extends BaseQueryParams {
  category?: string;
  city?: string;
  onlyAvailable?: boolean;
  upcomingOnly?: boolean;
}

export interface EventRequest {
  title: string;
  category: EventCategory;
  description?: string;
  imageUrl?: string;
  performerIds: string[];
}

export interface EventScheduleRequest {
  venueId: string;
  dateAndTime: string;
  startingPrice: number;
}
