package org.example.eventmanagementapi.eventSchedule;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.example.eventmanagementapi.common.model.BaseEntity;
import org.example.eventmanagementapi.event.Event;
import org.example.eventmanagementapi.ticket.Ticket;
import org.example.eventmanagementapi.venue.Venue;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Entity
@Table(
        name = "event_schedule",
        indexes = {
                @Index(
                        name = "idx_event_schedule_event",
                        columnList = "event_id"
                ),
                @Index(
                        name = "idx_event_schedule_venue",
                        columnList = "venue_id"
                ),
                @Index(
                        name = "idx_event_schedule_date",
                        columnList = "date_and_time"
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Getter
@Setter
public class EventSchedule extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "venue_id", nullable = false)
    private Venue venue;

    @Column(name = "date_and_time", nullable = false)
    private LocalDateTime dateAndTime;

    @Column(
            name = "starting_price",
            nullable = false,
            precision = 10,
            scale = 2
    )
    private BigDecimal startingPrice;

    @OneToMany(mappedBy = "schedule")
    @Setter(AccessLevel.NONE)
    private final List<Ticket> tickets = new ArrayList<>();

    public EventSchedule(Event event, Venue venue, LocalDateTime dateAndTime, BigDecimal startingPrice) {
        this.event = event;
        this.venue = venue;
        this.dateAndTime = dateAndTime;
        this.startingPrice = startingPrice;
    }

    public List<Ticket> getTickets() {
        return Collections.unmodifiableList(tickets);
    }
}
