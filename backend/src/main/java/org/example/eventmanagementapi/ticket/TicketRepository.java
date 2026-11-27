package org.example.eventmanagementapi.ticket;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
interface TicketRepository extends JpaRepository<Ticket, UUID> {

    @EntityGraph(attributePaths = {"user", "schedule", "schedule.event", "schedule.venue", "schedule.venue.building"})
    Optional<Ticket> findByIdAndDeletedFalse(UUID id);

    Optional<Ticket> findByScheduleIdAndSeatNumber(UUID scheduleId, String seatNumber);

    boolean existsByScheduleIdAndSeatNumberAndDeletedFalse(UUID scheduleId, String seatNumber);

    @EntityGraph(attributePaths = {"schedule", "schedule.event", "schedule.venue", "schedule.venue.building"})
    Page<Ticket> findByUserIdAndDeletedFalse(UUID userId, Pageable pageable);

    List<Ticket> findByScheduleEventIdAndDeletedFalse(UUID eventId);

    List<Ticket> findByScheduleIdAndDeletedFalse(UUID scheduleId);

    @Query("""
            SELECT t.seatNumber
            FROM Ticket t
            WHERE t.schedule.id = :scheduleId
              AND t.deleted = false
            """)
    List<String> findBookedSeatNumbersByScheduleId(@Param("scheduleId") UUID scheduleId);

    long countByScheduleIdAndDeletedFalse(UUID scheduleId);

    boolean existsByScheduleId(UUID scheduleId);

    boolean existsByScheduleEventIdAndDeletedFalse(UUID eventId);

}
