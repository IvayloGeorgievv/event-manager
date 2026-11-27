package org.example.eventmanagementapi.event;

import org.example.eventmanagementapi.event.dto.EventRequestDTO;
import org.example.eventmanagementapi.event.dto.EventResponseDTO;
import org.example.eventmanagementapi.event.dto.EventSummaryResponseDTO;
import org.example.eventmanagementapi.event.dto.ShowScheduleDTO;
import org.example.eventmanagementapi.performer.Performer;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring")
interface EventMapper {

    @Mapping(target = "performerNames", source = "performers")
    EventResponseDTO toResponseDTO(Event event);

    @Mapping(target = "performerNames", source = "performers")
    EventSummaryResponseDTO toSummaryResponseDTO(Event event);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deleted", ignore = true)
    @Mapping(target = "performers", ignore = true)
    @Mapping(target = "schedules", ignore = true)
    void updateEventFromDto(EventRequestDTO request, @MappingTarget Event event);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deleted", ignore = true)
    @Mapping(target = "performers", ignore = true)
    @Mapping(target = "schedules", ignore = true)
    Event toEntity(EventRequestDTO request);

    default String performerToName(final Performer performer) {
        return performer.getName();
    }
}
