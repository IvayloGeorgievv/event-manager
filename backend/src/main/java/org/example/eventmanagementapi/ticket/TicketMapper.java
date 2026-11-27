package org.example.eventmanagementapi.ticket;

import org.example.eventmanagementapi.ticket.dto.UserTicketResponseDTO;
import org.example.eventmanagementapi.ticket.dto.TicketRequestDTO;
import org.example.eventmanagementapi.ticket.dto.TicketResponseDTO;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
interface TicketMapper {

    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "userName", expression = "java(ticket.getUser().getFirstName() + \" \" + ticket.getUser().getLastName())")
    @Mapping(target = "eventId", source = "schedule.event.id")
    @Mapping(target = "eventTitle", source = "schedule.event.title")
    @Mapping(target = "scheduleId", source = "schedule.id")
    @Mapping(target = "venueId", source = "schedule.venue.id")
    @Mapping(target = "venueName", source = "schedule.venue.name")
    @Mapping(target = "cityName", source = "schedule.venue.building.city")
    @Mapping(target = "dateAndTime", source = "schedule.dateAndTime")
    TicketResponseDTO toResponseDTO(Ticket ticket);

    @Mapping(target = "ticketId", source = "id")
    @Mapping(target = "eventId", source = "schedule.event.id")
    @Mapping(target = "eventTitle", source = "schedule.event.title")
    @Mapping(target = "scheduleId", source = "schedule.id")
    @Mapping(target = "dateAndTime", source = "schedule.dateAndTime")
    @Mapping(target = "venueId", source = "schedule.venue.id")
    @Mapping(target = "venueName", source = "schedule.venue.name")
    @Mapping(target = "cityName", source = "schedule.venue.building.city")
    UserTicketResponseDTO toUserTicketDTO(Ticket ticket);
}
