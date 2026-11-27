export interface BaseEntity {
  id: string;
  version?: number;
  createdAt?: string; // ISO LocalDateTime string (UTC)
  updatedAt?: string; // ISO LocalDateTime string (UTC)
  deleted?: boolean;
}
