package org.example.eventmanagementapi.eventSchedule;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EventScheduleRepository extends JpaRepository<EventSchedule, UUID> {

    @EntityGraph(attributePaths = {
            "event",
            "venue",
            "venue.building"
    })
    Optional<EventSchedule>
    findByIdAndDeletedFalseAndEventDeletedFalse(UUID id);

    @EntityGraph(attributePaths = {
            "venue",
            "venue.building"
    })
    List<EventSchedule>
    findByEventIdAndDeletedFalseOrderByDateAndTimeAsc(UUID eventId);

    @EntityGraph(attributePaths = {
            "venue",
            "venue.building"
    })
    @Query("""
            SELECT schedule
            FROM EventSchedule schedule
            WHERE schedule.event.id = :eventId
              AND schedule.deleted = false
              AND schedule.dateAndTime > :dateAndTime
            ORDER BY schedule.dateAndTime ASC
            """)
    List<EventSchedule> findByEventIdAndDeletedFalseAndDateAndTimeAfterOrderByDateAndTimeAsc(
            @Param("eventId") UUID eventId,
            @Param("dateAndTime") LocalDateTime dateAndTime
    );

    boolean existsByIdAndEventIdAndDeletedFalse(UUID scheduleId, UUID eventId);


}
