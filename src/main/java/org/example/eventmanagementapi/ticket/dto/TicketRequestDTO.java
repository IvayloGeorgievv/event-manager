package org.example.eventmanagementapi.ticket.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record TicketRequestDTO(
        @NotNull(message = "User ID is required")
        UUID userId,

        @NotNull(message = "Schedule ID is required")
        UUID scheduleId,

        @NotBlank(message = "Seat number is required")
        @Size(max = 50)
        String seatNumber
) {
}
