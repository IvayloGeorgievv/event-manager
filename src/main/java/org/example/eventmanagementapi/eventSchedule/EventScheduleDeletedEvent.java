package org.example.eventmanagementapi.eventSchedule;

import java.util.UUID;

public record EventScheduleDeletedEvent(
        UUID scheduleId
) {
}
