export interface TicketRequest {
  userId: string;
  scheduleId: string;
  seatNumber: string;
}

export interface BatchTicketPurchaseRequest {
  scheduleId: string;
  seatNumbers: string[];
  phoneNumber?: string;
  address?: string;
  postalCode?: string;
}

export interface TicketResponse {
  id: string;

  userId: string;
  userName: string;

  eventId: string;
  eventTitle: string;

  scheduleId: string;

  venueId: string;
  venueName: string;
  cityName: string;

  dateAndTime: string;

  seatNumber: string;
  pricePaid: number;
}

export interface UserTicketResponse {
  ticketId: string;

  eventId: string;
  eventTitle: string;

  scheduleId: string;
  dateAndTime: string;

  venueId: string;
  venueName: string;
  cityName: string;

  seatNumber: string;
  pricePaid: number;
}
