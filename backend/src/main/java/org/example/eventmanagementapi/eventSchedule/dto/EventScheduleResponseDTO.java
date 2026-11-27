package org.example.eventmanagementapi.eventSchedule.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record EventScheduleResponseDTO(
        UUID id,

        UUID eventId,
        String eventTitle,

        UUID venueId,
        String venueName,
        String city,
        String venueAddress,
        Integer venueCapacity,

        LocalDateTime dateAndTime,
        BigDecimal startingPrice,

        long soldTickets,
        long availableSeats
) {
}
