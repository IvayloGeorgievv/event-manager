package org.example.eventmanagementapi.event;

import org.example.eventmanagementapi.common.exception.ResourceNotFoundException;
import org.example.eventmanagementapi.event.dto.EventRequestDTO;
import org.example.eventmanagementapi.event.dto.EventResponseDTO;
import org.example.eventmanagementapi.performer.Performer;
import org.example.eventmanagementapi.performer.PerformerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mapstruct.factory.Mappers;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Collections;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EventServiceTest {

    @Mock
    private EventRepository eventRepository;

    @Mock
    private PerformerService performerService;

    @Spy
    private EventMapper eventMapper = Mappers.getMapper(EventMapper.class);

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @InjectMocks
    private EventServiceImpl eventService;

    private UUID eventId;
    private Event event;

    @BeforeEach
    void setUp() {
        eventId = UUID.randomUUID();

        event = new Event("Concert", EventCategory.CONCERT, "Concert description", "https://example.com/concert.jpg");

        ReflectionTestUtils.setField(event, "id", eventId);
    }

    @Test
    @DisplayName("Successfully get Event by ID and map to EventResponseDTO using EventMapper")
    void getEventById_ShouldSucceed_AndMapFieldsCorrectly() {
        //Arrange
        when(eventRepository.findByIdAndDeletedFalse(eventId)).thenReturn(Optional.of(event));

        //Act
        EventResponseDTO actualResponse = eventService.getEventById(eventId);

        //Assert
        assertNotNull(actualResponse);
        assertEquals(eventId, actualResponse.id());
        assertEquals("Concert", actualResponse.title());
        assertEquals(EventCategory.CONCERT, actualResponse.category());
        assertEquals("Concert description", actualResponse.description());
    }

    @Test
    @DisplayName("Successfully update Event")
    void updateEvent_ShouldSucceed() {
        EventRequestDTO request = new EventRequestDTO("New Title", EventCategory.MUSICAL, "Updated description", "https://example.com/updated.jpg", Collections.emptyList());

        when(eventRepository.findByIdAndDeletedFalse(eventId)).thenReturn(Optional.of(event));

        //Act
        EventResponseDTO response = eventService.updateEvent(eventId, request);

        //Assert
        assertEquals("New Title", response.title());
        assertEquals(EventCategory.MUSICAL, response.category());
        assertEquals("Updated description", response.description());

        verify(eventMapper, times(1)).updateEventFromDto(request, event);
    }

    @Test
    @DisplayName("Hard delete Event from repository when event exists")
    void hardDeleteEvent_ShouldDeleteEvent_WhenEventExists() {
        // Arrange
        when(eventRepository.existsById(eventId)).thenReturn(true);

        // Act
        eventService.hardDeleteEvent(eventId);

        // Assert
        verify(eventRepository, times(1)).deleteById(eventId);

        verify(eventPublisher, never()).publishEvent(any());
    }

    @Test
    @DisplayName("Throw ResourceNotFoundException when hard deleting a non-existent Event")
    void hardDeleteEvent_ShouldThrowException_WhenEventNotFound() {
        // Arrange
        when(eventRepository.existsById(eventId)).thenReturn(false);

        // Act & Assert
        ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> eventService.hardDeleteEvent(eventId));

        assertEquals("Event not found with ID: " + eventId, exception.getMessage());

        verify(eventRepository, never()).delete((Event) any());
    }

    @Test
    @DisplayName("Publish EventDeletedEvent on Soft Delete")
    void softDeleteEvent_ShouldPublishEvent() {
        //Arrange
        when(eventRepository.findByIdAndDeletedFalse(eventId)).thenReturn(Optional.of(event));

        ArgumentCaptor<EventDeletedEvent> eventCaptor = ArgumentCaptor.forClass(EventDeletedEvent.class);

        //Act
        eventService.softDeleteEvent(eventId);

        //Assert
        verify(eventPublisher, times(1)).publishEvent(eventCaptor.capture());

        EventDeletedEvent publishedEvent = eventCaptor.getValue();

        assertEquals(eventId, publishedEvent.eventId());

        assertTrue(event.isDeleted());
    }

    @Test
    @DisplayName("Throw BusinessLogicException on trying to add already added Performer to Event")
    void addPerformerToEvent_ShouldThrowException_WhenDuplicatePerformer() {
        UUID performerId = UUID.randomUUID();
        Performer performer = new Performer("A Group");

        ReflectionTestUtils.setField(performer, "id", performerId);

        event.addPerformer(performer);

        when(eventRepository.findByIdAndDeletedFalse(eventId)).thenReturn(Optional.of(event));

        when(performerService.getPerformerEntityById(performerId)).thenReturn(performer);

        var exception = assertThrows(org.example.eventmanagementapi.common.exception.BusinessLogicException.class, () -> eventService.addPerformerToEvent(eventId, performerId));

        assertEquals("Performer is already added to this event!", exception.getMessage());

        assertEquals(1, event.getPerformers().size());
    }

    @Test
    @DisplayName("Throw BusinessLogicException when removing a Performer who is not assigned to Event")
    void removePerformerFromEvent_ShouldThrowException_WhenPerformerNotAssociated() {
        UUID performerId = UUID.randomUUID();

        Performer performer = new Performer("Guest Artist");

        ReflectionTestUtils.setField(performer, "id", performerId);

        when(eventRepository.findByIdAndDeletedFalse(eventId)).thenReturn(Optional.of(event));

        when(performerService.getPerformerEntityById(performerId)).thenReturn(performer);

        var exception = assertThrows(org.example.eventmanagementapi.common.exception.BusinessLogicException.class, () -> eventService.removePerformerFromEvent(eventId, performerId));

        assertEquals("Performer is not associated with this event!", exception.getMessage());
    }
}