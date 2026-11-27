import { BaseEntity } from '../../../core/base-entity.model';

export interface Venue extends BaseEntity {
  name: string;
  capacity: number;
  buildingId: string;
  buildingName: string;
  city: string;
  address: string;
}
