export type SeatStatus = 'available' | 'selected' | 'reserved';
export type SectorType = 'vip' | 'parterre' | 'balcony';

export interface SectorConfig {
  id: SectorType;
  name: string;
  rows: string[];
  seatsPerRow: number;
  color: string;
}

export interface Seat {
  id: string;
  row: string;
  number: number;
  sector: SectorType;
  price: number;
  status: SeatStatus;
}
