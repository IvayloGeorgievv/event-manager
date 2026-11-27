package org.example.eventmanagementapi.ticket;

import lombok.RequiredArgsConstructor;
import org.example.eventmanagementapi.common.exception.BusinessLogicException;
import org.example.eventmanagementapi.common.exception.ResourceNotFoundException;
import org.example.eventmanagementapi.event.EventDeletedEvent;
import org.example.eventmanagementapi.eventSchedule.EventSchedule;
import org.example.eventmanagementapi.eventSchedule.EventScheduleDeletedEvent;
import org.example.eventmanagementapi.eventSchedule.EventScheduleService;
import org.example.eventmanagementapi.ticket.dto.BatchTicketPurchaseRequestDTO;
import org.example.eventmanagementapi.ticket.dto.TicketRequestDTO;
import org.example.eventmanagementapi.ticket.dto.TicketResponseDTO;
import org.example.eventmanagementapi.ticket.dto.UserTicketResponseDTO;
import org.example.eventmanagementapi.user.User;
import org.example.eventmanagementapi.user.UserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TicketServiceImpl implements TicketService {

    private static final BigDecimal VIP_MULTIPLIER = new BigDecimal("1.50");
    private static final BigDecimal PARTERRE_MULTIPLIER = new BigDecimal("1.20");
    private static final BigDecimal BALCONY_MULTIPLIER = BigDecimal.ONE;

    private final TicketRepository ticketRepository;
    private final UserService userService;
    private final EventScheduleService eventScheduleService;
    private final TicketMapper ticketMapper;

    @Override
    @Transactional
    public TicketResponseDTO buyTicket(final TicketRequestDTO request) {
        final User user = userService.getUserEntityById(request.userId());
        final EventSchedule schedule = eventScheduleService.getScheduleEntityById(request.scheduleId());
        final String normalizedSeat = request.seatNumber().trim().toUpperCase();

        validateScheduleTimingAndCapacity(schedule);

        final BigDecimal calculatedPrice = calculateSeatPrice(schedule.getStartingPrice(), normalizedSeat);
        final Ticket ticket = createOrReuseCanceledTicket(user, schedule, normalizedSeat, calculatedPrice);

        final Ticket savedTicket = ticketRepository.save(ticket);

        return ticketMapper.toResponseDTO(savedTicket);
    }

    @Override
    @Transactional
    public List<TicketResponseDTO> purchaseTicketsBatch(final BatchTicketPurchaseRequestDTO request, final String userEmail) {
        final User user = userService.getUserEntityByEmail(userEmail);

        final EventSchedule schedule = eventScheduleService.getScheduleEntityById(request.scheduleId());

        // Update optional billing details
        if (request.phoneNumber() != null && !request.phoneNumber().isBlank()) {
            user.setPhoneNumber(request.phoneNumber().trim());
        }

        if (request.address() != null && !request.address().isBlank()) {
            user.setAddress(request.address().trim());
        }

        if (request.postalCode() != null && !request.postalCode().isBlank()) {
            user.setPostalCode(request.postalCode().trim());
        }

        // Normalize seats and prevent duplicates in the same order
        final Set<String> uniqueSeats = new LinkedHashSet<>();

        for (final String rawSeat : request.seatNumbers()) {
            final String normalized = rawSeat.trim().toUpperCase();

            if (!uniqueSeats.add(normalized)) {
                throw new BusinessLogicException("Duplicate seat selected in the same order: " + normalized);
            }
        }

        validateScheduleTiming(schedule);

        final long soldTickets = countActiveTicketsForSchedule(schedule.getId());

        final int venueCapacity = schedule.getVenue().getCapacity();

        if (soldTickets + uniqueSeats.size() > venueCapacity) {
            throw new BusinessLogicException("Not enough capacity available for this show!");
        }

        final List<Ticket> ticketsToSave = new ArrayList<>();

        for (final String seatNumber : uniqueSeats) {
            final BigDecimal seatPrice = calculateSeatPrice(schedule.getStartingPrice(), seatNumber);
            final Ticket ticket = createOrReuseCanceledTicket(user, schedule, seatNumber, seatPrice);

            ticketsToSave.add(ticket);
        }

        return ticketRepository.saveAll(ticketsToSave).stream().map(ticketMapper::toResponseDTO).toList();
    }

    @Override
    public List<String> getBookedSeatsForSchedule(final UUID scheduleId) {
        eventScheduleService.getScheduleEntityById(scheduleId);

        return ticketRepository.findBookedSeatNumbersByScheduleId(scheduleId);
    }

    @Override
    public long countActiveTicketsForSchedule(final UUID scheduleId) {
        return ticketRepository.countByScheduleIdAndDeletedFalse(scheduleId);
    }

    @Override
    public boolean hasActiveTicketsForEvent(final UUID eventId) {
        return ticketRepository.existsByScheduleEventIdAndDeletedFalse(eventId);
    }

    @Override
    public boolean hasActiveTicketsForSchedule(final UUID scheduleId) {
        return countActiveTicketsForSchedule(scheduleId) > 0;
    }

    @Override
    public boolean hasAnyTicketsForSchedule(final UUID scheduleId) {
        return ticketRepository.existsByScheduleId(scheduleId);
    }

    @Override
    public TicketResponseDTO getTicketById(final UUID ticketId) {
        return ticketMapper.toResponseDTO(getTicketEntityById(ticketId));
    }

    @Override
    public Page<UserTicketResponseDTO> getTicketsByUser(final UUID userId, final Pageable pageable) {
        return ticketRepository.findByUserIdAndDeletedFalse(userId, pageable).map(ticketMapper::toUserTicketDTO);
    }

    @Override
    public Page<UserTicketResponseDTO> getMyTickets(final String userEmail, final Pageable pageable) {
        final User user = userService.getUserEntityByEmail(userEmail);
        return ticketRepository.findByUserIdAndDeletedFalse(user.getId(), pageable).map(ticketMapper::toUserTicketDTO);
    }

    @Override
    @Transactional
    public void cancelTicket(final UUID ticketId) {
        final Ticket ticket = getTicketEntityById(ticketId);
        ticket.setDeleted(true);
    }

    @Override
    @Transactional
    public void hardDeleteTicket(final UUID ticketId) {
        final Ticket ticket = ticketRepository.findById(ticketId).orElseThrow(() -> new ResourceNotFoundException("Ticket not found with ID: " + ticketId));
        ticketRepository.delete(ticket);
    }

    @TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
    public void handleScheduleDeleted(final EventScheduleDeletedEvent event) {
        final List<Ticket> tickets = ticketRepository.findByScheduleIdAndDeletedFalse(event.scheduleId());

        tickets.forEach(ticket -> ticket.setDeleted(true));
    }

    @TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
    public void validateEventDeletion(final EventDeletedEvent event) {
        if (hasActiveTicketsForEvent(event.eventId())) {
            throw new BusinessLogicException("Cannot delete event because it still has active tickets. " + "Cancel the affected schedules first.");
        }
    }

    private Ticket getTicketEntityById(final UUID ticketId) {
        return ticketRepository.findByIdAndDeletedFalse(ticketId).orElseThrow(() -> new ResourceNotFoundException("Active ticket not found with ID: " + ticketId));
    }

    private void validateScheduleTimingAndCapacity(final EventSchedule schedule) {
        validateScheduleTiming(schedule);

        final long soldTickets = countActiveTicketsForSchedule(schedule.getId());

        if (soldTickets >= schedule.getVenue().getCapacity()) {
            throw new BusinessLogicException("No more capacity available for this show!");
        }
    }

    private void validateScheduleTiming(final EventSchedule schedule) {
        if (!schedule.getDateAndTime().isAfter(LocalDateTime.now(ZoneOffset.UTC))) {
            throw new BusinessLogicException("Cannot buy a ticket for a past show!");
        }
    }

    private Ticket createOrReuseCanceledTicket(final User user, final EventSchedule schedule, final String seatNumber, final BigDecimal seatPrice) {
        return ticketRepository.findByScheduleIdAndSeatNumber(schedule.getId(), seatNumber).map(existingTicket -> {
            if (!existingTicket.isDeleted()) {
                throw new BusinessLogicException("Seat" + seatNumber + " is already booked!");
            }
            existingTicket.setUser(user);
            existingTicket.setPricePaid(seatPrice);
            existingTicket.setDeleted(false);
            return existingTicket;
        }).orElseGet(() -> new Ticket(user, schedule, seatNumber, seatPrice));
    }

    private BigDecimal calculateSeatPrice(final BigDecimal basePrice, final String seatNumber) {
        if (seatNumber == null || seatNumber.isBlank()) {
            return basePrice;
        }
        final char row = Character.toUpperCase(seatNumber.trim().charAt(0));
        final BigDecimal multiplier;
        if (row == 'A' || row == 'B') {
            multiplier = VIP_MULTIPLIER;
        } else if (row >= 'C' && row <= 'F') {
            multiplier = PARTERRE_MULTIPLIER;
        } else {
            multiplier = BALCONY_MULTIPLIER;
        }
        return basePrice.multiply(multiplier).setScale(2, RoundingMode.HALF_UP);
    }
}
