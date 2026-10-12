package org.example.eventmanagementapi.ticket;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.example.eventmanagementapi.common.model.BaseEntity;
import org.example.eventmanagementapi.eventSchedule.EventSchedule;
import org.example.eventmanagementapi.user.User;

import java.math.BigDecimal;

@Entity
@Table(
        name = "ticket",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_schedule_seat",
                columnNames = {"schedule_id", "seat_number"}
        ),
        indexes = {
                @Index(
                        name = "idx_ticket_schedule",
                        columnList = "schedule_id"
                ),
                @Index(
                        name = "idx_ticket_user",
                        columnList = "user_id"
                )
        }
)
@NoArgsConstructor
@Getter
@Setter
public class Ticket extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "schedule_id", nullable = false)
    private EventSchedule schedule;

    @Column(name = "seat_number", nullable = false, length = 50)
    private String seatNumber;

    @Column(name = "price_paid", nullable = false, precision = 10, scale = 2)
    private BigDecimal pricePaid;

    public Ticket(User user, EventSchedule schedule, String seatNumber) {
        this.user = user;
        this.schedule = schedule;
        this.seatNumber = seatNumber;
        this.pricePaid = schedule.getStartingPrice();
    }

    public Ticket(User user, EventSchedule schedule, String seatNumber, BigDecimal pricePaid) {
        this.user = user;
        this.schedule = schedule;
        this.seatNumber = seatNumber;
        this.pricePaid = pricePaid;
    }
}
