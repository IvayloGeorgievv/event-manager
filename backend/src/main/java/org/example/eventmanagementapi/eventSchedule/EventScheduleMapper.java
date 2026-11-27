package org.example.eventmanagementapi.eventSchedule;

import org.example.eventmanagementapi.eventSchedule.dto.EventScheduleResponseDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface EventScheduleMapper {

    @Mapping(target = "eventId", source = "schedule.event.id")
    @Mapping(target = "eventTitle", source = "schedule.event.title")
    @Mapping(target = "venueId", source = "schedule.venue.id")
    @Mapping(target = "venueName", source = "schedule.venue.name")
    @Mapping(target = "city", source = "schedule.venue.building.city")
    @Mapping(target = "venueAddress", source = "schedule.venue.building.address")
    @Mapping(target = "venueCapacity", source = "schedule.venue.capacity")
    @Mapping(target = "soldTickets", source = "soldTickets")
    @Mapping(target = "availableSeats", expression = "java(schedule.getVenue().getCapacity() - soldTickets)")
    EventScheduleResponseDTO toResponseDTO(EventSchedule schedule, long soldTickets);
}
