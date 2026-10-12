package org.example.eventmanagementapi.ticket.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record TicketResponseDTO(
        UUID id,
        UUID userId,
        String userName,
        UUID eventId,
        String eventTitle,
        UUID scheduleId,
        UUID venueId,
        String venueName,
        String cityName,
        LocalDateTime dateAndTime,
        String seatNumber,
        BigDecimal pricePaid
) {
}
