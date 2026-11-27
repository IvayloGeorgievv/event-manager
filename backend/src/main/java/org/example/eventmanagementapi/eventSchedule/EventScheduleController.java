package org.example.eventmanagementapi.eventSchedule;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.eventmanagementapi.eventSchedule.dto.EventScheduleRequestDTO;
import org.example.eventmanagementapi.eventSchedule.dto.EventScheduleResponseDTO;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/events/{eventId}/schedules")
@RequiredArgsConstructor
public class EventScheduleController {

    private final EventScheduleFacade eventScheduleFacade;

    @GetMapping
    public ResponseEntity<List<EventScheduleResponseDTO>> getSchedulesForEvent(@PathVariable UUID eventId) {
        return ResponseEntity.ok(eventScheduleFacade.getSchedulesForEvent(eventId));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<EventScheduleResponseDTO>> getUpcomingSchedulesForEvent(@PathVariable UUID eventId) {
        return ResponseEntity.ok(eventScheduleFacade.getUpcomingSchedulesForEvent(eventId));
    }

    @GetMapping("/{scheduleId}")
    public ResponseEntity<EventScheduleResponseDTO> getSchedule(@PathVariable UUID eventId, @PathVariable UUID scheduleId) {
        return ResponseEntity.ok(eventScheduleFacade.getSchedule(eventId, scheduleId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<EventScheduleResponseDTO> createSchedule(@PathVariable UUID eventId, @Valid @RequestBody EventScheduleRequestDTO request) {
        final EventScheduleResponseDTO created = eventScheduleFacade.createSchedule(eventId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{scheduleId}")
    public ResponseEntity<EventScheduleResponseDTO> updateSchedule(@PathVariable UUID eventId, @PathVariable UUID scheduleId, @Valid @RequestBody EventScheduleRequestDTO request) {
        return ResponseEntity.ok(eventScheduleFacade.updateSchedule(eventId, scheduleId, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{scheduleId}")
    public ResponseEntity<Void> softDeleteSchedule(@PathVariable UUID eventId, @PathVariable UUID scheduleId) {
        eventScheduleFacade.softDeleteSchedule(eventId, scheduleId);

        return ResponseEntity.noContent().build();
    }
}