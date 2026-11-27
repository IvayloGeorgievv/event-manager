package org.example.eventmanagementapi.eventSchedule;

import lombok.RequiredArgsConstructor;
import org.example.eventmanagementapi.common.exception.BusinessLogicException;
import org.example.eventmanagementapi.event.Event;
import org.example.eventmanagementapi.event.EventService;
import org.example.eventmanagementapi.eventSchedule.dto.EventScheduleRequestDTO;
import org.example.eventmanagementapi.eventSchedule.dto.EventScheduleResponseDTO;
import org.example.eventmanagementapi.ticket.TicketService;
import org.example.eventmanagementapi.venue.Venue;
import org.example.eventmanagementapi.venue.VenueService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EventScheduleFacade {

    private final EventScheduleService eventScheduleService;
    private final EventService eventService;
    private final VenueService venueService;
    private final TicketService ticketService;
    private final EventScheduleMapper eventScheduleMapper;

    @Transactional
    public EventScheduleResponseDTO createSchedule(final UUID eventId, final EventScheduleRequestDTO request) {
        final Event event = eventService.getEventEntityById(eventId);
        final Venue venue = venueService.getVenueEntityById(request.venueId());

        final EventSchedule schedule = eventScheduleService.createSchedule(event, venue, request.dateAndTime(), request.startingPrice());

        return toResponseDTO(schedule);
    }

    @Transactional
    public EventScheduleResponseDTO updateSchedule(final UUID eventId, final UUID scheduleId, final EventScheduleRequestDTO request) {
        validateScheduleBelongsToEvent(scheduleId, eventId);

        final Venue venue = venueService.getVenueEntityById(request.venueId());

        final long soldTickets = ticketService.countActiveTicketsForSchedule(scheduleId);

        if (soldTickets > venue.getCapacity()) {
            throw new BusinessLogicException("Cannot move schedule to venue '" + venue.getName() + "' because its capacity is " + venue.getCapacity() + ", but " + soldTickets + " tickets are already sold");
        }

        final EventSchedule schedule = eventScheduleService.updateSchedule(scheduleId, venue, request.dateAndTime(), request.startingPrice());

        return toResponseDTO(schedule);
    }

    public EventScheduleResponseDTO getSchedule(final UUID eventId, final UUID scheduleId) {
        validateScheduleBelongsToEvent(scheduleId, eventId);
        final EventSchedule schedule = eventScheduleService.getScheduleEntityById(scheduleId);

        return toResponseDTO(schedule);
    }

    public List<EventScheduleResponseDTO> getSchedulesForEvent(final UUID eventId) {
        eventService.getEventEntityById(eventId);
        return eventScheduleService.getSchedulesForEvent(eventId).stream().map(this::toResponseDTO).toList();
    }

    public List<EventScheduleResponseDTO> getUpcomingSchedulesForEvent(final UUID eventId) {
        eventService.getEventEntityById(eventId);

        return eventScheduleService.getUpcomingSchedulesForEvent(eventId).stream().map(this::toResponseDTO).toList();
    }

    @Transactional
    public void softDeleteSchedule(final UUID eventId, final UUID scheduleId) {
        validateScheduleBelongsToEvent(scheduleId, eventId);
        eventScheduleService.softDeleteSchedule(scheduleId);
    }

    @Transactional
    public void hardDeleteSchedule(final UUID eventId, final UUID scheduleId) {
        validateScheduleBelongsToEvent(scheduleId, eventId);

        if (ticketService.hasActiveTicketsForSchedule(scheduleId)) {

            throw new BusinessLogicException("Cannot permanently delete a schedule with active tickets");
        }

        eventScheduleService.hardDeleteSchedule(scheduleId);
    }

    private EventScheduleResponseDTO toResponseDTO(final EventSchedule schedule) {
        final long soldTickets = ticketService.countActiveTicketsForSchedule(schedule.getId());

        return eventScheduleMapper.toResponseDTO(schedule, soldTickets);
    }

    private void validateScheduleBelongsToEvent(final UUID scheduleId, final UUID eventId) {
        eventService.getEventEntityById(eventId);

        if (!eventScheduleService.scheduleBelongsToEvent(scheduleId, eventId)) {

            throw new BusinessLogicException("Schedule with ID " + scheduleId + " does not belong to event with ID " + eventId);
        }
    }
}