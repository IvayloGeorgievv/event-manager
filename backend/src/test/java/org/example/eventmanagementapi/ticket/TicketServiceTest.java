package org.example.eventmanagementapi.ticket;

import org.example.eventmanagementapi.building.Building;
import org.example.eventmanagementapi.common.exception.BusinessLogicException;
import org.example.eventmanagementapi.event.Event;
import org.example.eventmanagementapi.event.EventCategory;
import org.example.eventmanagementapi.event.EventDeletedEvent;
import org.example.eventmanagementapi.eventSchedule.EventSchedule;
import org.example.eventmanagementapi.eventSchedule.EventScheduleDeletedEvent;
import org.example.eventmanagementapi.eventSchedule.EventScheduleService;
import org.example.eventmanagementapi.ticket.dto.TicketRequestDTO;
import org.example.eventmanagementapi.ticket.dto.TicketResponseDTO;
import org.example.eventmanagementapi.user.Role;
import org.example.eventmanagementapi.user.User;
import org.example.eventmanagementapi.user.UserService;
import org.example.eventmanagementapi.venue.Venue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mapstruct.factory.Mappers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TicketServiceTest {

    @Mock
    private TicketRepository ticketRepository;

    @Mock
    private UserService userService;

    @Mock
    private EventScheduleService eventScheduleService;

    @Spy
    private TicketMapper ticketMapper = Mappers.getMapper(TicketMapper.class);

    @InjectMocks
    private TicketServiceImpl ticketService;

    // Field-Level to be reachable for each Test
    private UUID userId;
    private UUID eventId;
    private UUID scheduleId;
    private UUID venueId;
    private UUID ticketId;
    private String seatNumber;
    private TicketRequestDTO ticketRequestDTO;
    private User user;
    private Event event;
    private EventSchedule schedule;

    @BeforeEach
    void setUp() {
        //Arrange
        userId = UUID.randomUUID();
        eventId = UUID.randomUUID();
        scheduleId = UUID.randomUUID();
        venueId = UUID.randomUUID();
        ticketId = UUID.randomUUID();
        seatNumber = "A-12";

        ticketRequestDTO = new TicketRequestDTO(userId, scheduleId, seatNumber);

        user = new User("John", "Doe", "john@gmail.com", "password123!", Role.ROLE_USER);

        ReflectionTestUtils.setField(user, "id", userId);

        Building building = new Building("Main Hall", "Sofia", "Center 1");

        Venue venue = new Venue("Stage A", 100, building);

        ReflectionTestUtils.setField(venue, "id", venueId);

        event = new Event("Rock Concert", EventCategory.CONCERT, "Rock Concert description", null);

        ReflectionTestUtils.setField(event, "id", eventId);

        schedule = new EventSchedule(event, venue, LocalDateTime.now().plusDays(5), new BigDecimal("50.00"));

        ReflectionTestUtils.setField(schedule, "id", scheduleId);
    }

    @Test
    @DisplayName("Successfully purchase a Ticket when data is valid and there is available capacity")
    void buyTicket_ShouldSucceed() {

        //Arrange for current Test
        Ticket savedTicket = new Ticket(user, schedule, seatNumber, new BigDecimal("75.00"));

        ReflectionTestUtils.setField(savedTicket, "id", ticketId);

        when(userService.getUserEntityById(userId)).thenReturn(user);

        when(eventScheduleService.getScheduleEntityById(scheduleId)).thenReturn(schedule);

        when(ticketRepository.countByScheduleIdAndDeletedFalse(scheduleId)).thenReturn(0L);

        when(ticketRepository.findByScheduleIdAndSeatNumber(scheduleId, seatNumber)).thenReturn(Optional.empty());

        when(ticketRepository.save(any(Ticket.class))).thenReturn(savedTicket);

        //Act
        TicketResponseDTO actualResponse = ticketService.buyTicket(ticketRequestDTO);

        //Assert
        assertNotNull(actualResponse);
        assertEquals(ticketId, actualResponse.id());
        assertEquals(userId, actualResponse.userId());
        assertEquals(eventId, actualResponse.eventId());
        assertEquals(scheduleId, actualResponse.scheduleId());
        assertEquals("John Doe", actualResponse.userName());
        assertEquals("Rock Concert", actualResponse.eventTitle());
        assertEquals("A-12", actualResponse.seatNumber());
        assertEquals(new BigDecimal("75.00"), actualResponse.pricePaid());

        verify(ticketRepository, times(1)).save(any(Ticket.class));
    }

    @Test
    @DisplayName("Throw a BusinessLogicException when seat is already booked")
    void buyTicket_ShouldThrowException_WhenSeatAlreadyBooked() {

        Ticket existingTicket = new Ticket(user, schedule, seatNumber, new BigDecimal("75.00"));

        when(userService.getUserEntityById(userId)).thenReturn(user);

        when(eventScheduleService.getScheduleEntityById(scheduleId)).thenReturn(schedule);

        when(ticketRepository.countByScheduleIdAndDeletedFalse(scheduleId)).thenReturn(1L);

        when(ticketRepository.findByScheduleIdAndSeatNumber(scheduleId, seatNumber)).thenReturn(Optional.of(existingTicket));

        //Act & Assert
        BusinessLogicException exception = assertThrows(BusinessLogicException.class, () -> ticketService.buyTicket(ticketRequestDTO));

        assertEquals("SeatA-12 is already booked!", exception.getMessage());

        verify(ticketRepository, never()).save(any(Ticket.class));
    }

    @Test
    @DisplayName("Should soft delete Tickets on Soft Deleting Schedule")
    void handleScheduleDeleted_ShouldSoftDeleteTickets_WhenSoftDeletingSchedule() {

        //Arrange for current Test
        Ticket ticket1 = new Ticket(user, schedule, "B-01");

        Ticket ticket2 = new Ticket(user, schedule, "B-02");

        List<Ticket> activeTickets = List.of(ticket1, ticket2);

        when(ticketRepository.findByScheduleIdAndDeletedFalse(scheduleId)).thenReturn(activeTickets);

        //Creating the Event triggering Tickets soft deletion
        EventScheduleDeletedEvent deletedEvent = new EventScheduleDeletedEvent(scheduleId);

        //Act
        ticketService.handleScheduleDeleted(deletedEvent);

        //Assert
        assertTrue(ticket1.isDeleted());
        assertTrue(ticket2.isDeleted());
    }

    @Test
    @DisplayName("Throw BusinessLogicException when Soft Deleting Event with active Tickets")
    void validateEventDeletion_ShouldThrowException_WhenEventHasActiveTickets() {

        when(ticketRepository.existsByScheduleEventIdAndDeletedFalse(eventId)).thenReturn(true);

        EventDeletedEvent deletedEvent = new EventDeletedEvent(eventId);

        BusinessLogicException exception = assertThrows(BusinessLogicException.class, () -> ticketService.validateEventDeletion(deletedEvent));

        assertEquals("Cannot delete event because it still has active tickets. Cancel the affected schedules first.", exception.getMessage());
    }

    @Test
    @DisplayName("Allow Soft Deleting Event when Event has no active Tickets")
    void validateEventDeletion_ShouldSucceed_WhenEventHasNoActiveTickets() {

        when(ticketRepository.existsByScheduleEventIdAndDeletedFalse(eventId)).thenReturn(false);

        EventDeletedEvent deletedEvent = new EventDeletedEvent(eventId);

        ticketService.validateEventDeletion(deletedEvent);

        assertFalse(ticketService.hasActiveTicketsForEvent(eventId));
    }

    @ParameterizedTest(name = "Run {index} -> Buy ticket for seat: {0}")
    @ValueSource(strings = {"A-01", "VIP-12", "BALCONY-5", "SECTOR-C-99"})
    @DisplayName("Successfully purchase ticket for various seat formats")
    void buyTicket_ShouldSucceed_ForDifferentSeatNumbers(String candidateSeat) {
        // Arrange
        TicketRequestDTO request = new TicketRequestDTO(userId, scheduleId, candidateSeat);

        Ticket candidateTicket = new Ticket(user, schedule, candidateSeat, new BigDecimal("50.00"));

        ReflectionTestUtils.setField(candidateTicket, "id", UUID.randomUUID());

        when(userService.getUserEntityById(userId)).thenReturn(user);

        when(eventScheduleService.getScheduleEntityById(scheduleId)).thenReturn(schedule);

        when(ticketRepository.countByScheduleIdAndDeletedFalse(scheduleId)).thenReturn(0L);

        when(ticketRepository.findByScheduleIdAndSeatNumber(scheduleId, candidateSeat)).thenReturn(Optional.empty());

        when(ticketRepository.save(any(Ticket.class))).thenReturn(candidateTicket);

        // Act
        TicketResponseDTO response = ticketService.buyTicket(request);

        // Assert
        assertNotNull(response);
        assertEquals(candidateSeat, response.seatNumber());

        verify(ticketRepository, times(1)).save(any(Ticket.class));
    }

    @Test
    @DisplayName("Throw BusinessLogicException when trying to buy a Ticket for past Schedule")
    void buyTicket_ShouldThrowException_WhenPastSchedule() {

        schedule.setDateAndTime(LocalDateTime.now().minusDays(5));

        when(userService.getUserEntityById(userId)).thenReturn(user);

        when(eventScheduleService.getScheduleEntityById(scheduleId)).thenReturn(schedule);

        BusinessLogicException exception = assertThrows(BusinessLogicException.class, () -> ticketService.buyTicket(ticketRequestDTO));

        assertEquals("Cannot buy a ticket for a past show!", exception.getMessage());

        verify(ticketRepository, never()).save(any(Ticket.class));

        verify(ticketRepository, never()).findByScheduleIdAndSeatNumber(any(), any());
    }

    @Test
    @DisplayName("Cancel Ticket soft deletes Ticket")
    void cancelTicket_ShouldSoftDeleteTicket() {

        Ticket ticket = new Ticket(user, schedule, seatNumber);

        ReflectionTestUtils.setField(ticket, "id", ticketId);

        when(ticketRepository.findByIdAndDeletedFalse(ticketId)).thenReturn(Optional.of(ticket));

        ticketService.cancelTicket(ticketId);

        assertTrue(ticket.isDeleted());

        verify(ticketRepository, never()).delete(any());
    }
}