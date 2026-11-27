package org.example.eventmanagementapi.eventSchedule;

import org.example.eventmanagementapi.event.Event;
import org.example.eventmanagementapi.venue.Venue;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface EventScheduleService {

    EventSchedule createSchedule(Event event, Venue venue, LocalDateTime dateAndTime, BigDecimal startingPrice);

    EventSchedule updateSchedule(UUID scheduleId, Venue venue, LocalDateTime dateAndTime, BigDecimal startingPrice);

    EventSchedule getScheduleEntityById(UUID scheduleId);

    List<EventSchedule> getSchedulesForEvent(UUID eventId);

    List<EventSchedule> getUpcomingSchedulesForEvent(UUID eventId);

    boolean scheduleBelongsToEvent( UUID scheduleId, UUID eventId);

    void softDeleteSchedule(UUID scheduleId);

    void hardDeleteSchedule(UUID scheduleId);
}


