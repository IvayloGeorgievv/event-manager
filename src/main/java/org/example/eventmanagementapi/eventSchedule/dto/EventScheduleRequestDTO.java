package org.example.eventmanagementapi.eventSchedule.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record EventScheduleRequestDTO(

        @NotNull(message = "Venue ID is required")
        UUID venueId,

        @NotNull(message = "Date and time are required")
        @Future(message = "Schedule date must be in the future")
        LocalDateTime dateAndTime,

        @NotNull(message = "Starting price is required")
        @Positive(message = "Starting price must be positive")
        BigDecimal startingPrice
) {
}
