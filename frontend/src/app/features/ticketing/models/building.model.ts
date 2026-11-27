import { BaseEntity } from '../../../core/base-entity.model';

export interface BuildingModel extends BaseEntity {
  name: string;
  city: string;
  address: string;
}
