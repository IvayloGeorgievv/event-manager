package org.example.eventmanagementapi.event.dto;
import org.example.eventmanagementapi.event.EventCategory;

import java.util.List;
import java.util.UUID;

public record EventSummaryResponseDTO(
        UUID id,
        String title,
        EventCategory category,
        String description,
        String imageUrl,
        List<String> performerNames,
        boolean deleted
) {
}
