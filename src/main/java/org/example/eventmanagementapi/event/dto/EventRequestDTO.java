package org.example.eventmanagementapi.event.dto;

import jakarta.validation.constraints.*;
import org.example.eventmanagementapi.event.EventCategory;

import java.util.List;
import java.util.UUID;

public record EventRequestDTO(
        @NotBlank(message = "Title is required")
        @Size(max = 100)
        String title,

        @NotNull(message = "Category is required")
        EventCategory category,

        @Size(max = 2000, message = "Description cannot exceed 2000 characters")
        String description,

        @Size(max = 500, message = "Image URL cannot exceed 500 characters")
        String imageUrl,

        List<@NotNull UUID> performerIds
) {
}
