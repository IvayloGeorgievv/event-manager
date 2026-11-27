package org.example.eventmanagementapi.eventSchedule;

import lombok.RequiredArgsConstructor;
import org.example.eventmanagementapi.common.exception.BusinessLogicException;
import org.example.eventmanagementapi.common.exception.ResourceNotFoundException;
import org.example.eventmanagementapi.event.Event;
import org.example.eventmanagementapi.event.EventDeletedEvent;
import org.example.eventmanagementapi.venue.Venue;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EventScheduleServiceImpl implements EventScheduleService {
    private final EventScheduleRepository eventScheduleRepository;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    @Transactional
    public EventSchedule createSchedule(final Event event, final Venue venue, final LocalDateTime dateAndTime, final BigDecimal startingPrice) {
        validateFutureDate(dateAndTime);
        validateStartingPrice(startingPrice);

        final EventSchedule schedule = new EventSchedule(event, venue, dateAndTime, startingPrice);

        return eventScheduleRepository.save(schedule);
    }

    @Override
    @Transactional
    public EventSchedule updateSchedule(final UUID scheduleId, final Venue venue, final LocalDateTime dateAndTime, final BigDecimal startingPrice) {
        final EventSchedule schedule = getScheduleEntityById(scheduleId);

        validateFutureDate(dateAndTime);
        validateStartingPrice(startingPrice);

        schedule.setVenue(venue);
        schedule.setDateAndTime(dateAndTime);
        schedule.setStartingPrice(startingPrice);

        return schedule;
    }

    @Override
    public EventSchedule getScheduleEntityById(final UUID scheduleId) {
        return eventScheduleRepository.findByIdAndDeletedFalseAndEventDeletedFalse(scheduleId).orElseThrow(() -> new ResourceNotFoundException("Active event schedule not found with ID: " + scheduleId));
    }

    @Override
    public List<EventSchedule> getSchedulesForEvent(final UUID eventId) {
        return eventScheduleRepository.findByEventIdAndDeletedFalseOrderByDateAndTimeAsc(eventId);
    }

    @Override
    public List<EventSchedule> getUpcomingSchedulesForEvent(final UUID eventId) {
        return eventScheduleRepository.findByEventIdAndDeletedFalseAndDateAndTimeAfterOrderByDateAndTimeAsc(eventId, LocalDateTime.now(ZoneOffset.UTC));
    }

    @Override
    public boolean scheduleBelongsToEvent(final UUID scheduleId, final UUID eventId) {
        return eventScheduleRepository.existsByIdAndEventIdAndDeletedFalse(scheduleId, eventId);
    }

    @Override
    @Transactional
    public void softDeleteSchedule(final UUID scheduleId) {
        final EventSchedule schedule = getScheduleEntityById(scheduleId);
        schedule.setDeleted(true);

        // Publish event to trigger soft deletion on tickets of this soft deleted schedule
        eventPublisher.publishEvent(new EventScheduleDeletedEvent(scheduleId));
    }

    @Override
    @Transactional
    public void hardDeleteSchedule(final UUID scheduleId) {
        final EventSchedule schedule = getScheduleEntityById(scheduleId);
        eventScheduleRepository.delete(schedule);
    }

    @TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
    public void handleEventDeleted(final EventDeletedEvent event) {
        final List<EventSchedule> schedules = eventScheduleRepository.findByEventIdAndDeletedFalseOrderByDateAndTimeAsc(event.eventId());

        schedules.forEach(schedule -> schedule.setDeleted(true));
    }


    private void validateFutureDate(final LocalDateTime dateAndTime) {
        if (dateAndTime == null) {
            throw new BusinessLogicException("Schedule date and time are required");
        }

        if (!dateAndTime.isAfter(LocalDateTime.now(ZoneOffset.UTC))) {
            throw new BusinessLogicException("Event schedule must be in the future");
        }
    }

    private void validateStartingPrice(final BigDecimal startingPrice) {
        if (startingPrice == null) {
            throw new BusinessLogicException("Starting price is required");
        }

        if (startingPrice.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessLogicException("Starting price must be greater than zero");
        }
    }

}
