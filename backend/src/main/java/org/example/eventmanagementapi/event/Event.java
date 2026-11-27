package org.example.eventmanagementapi.event;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.example.eventmanagementapi.common.model.BaseEntity;
import org.example.eventmanagementapi.eventSchedule.EventSchedule;
import org.example.eventmanagementapi.performer.Performer;
import org.example.eventmanagementapi.ticket.Ticket;
import org.example.eventmanagementapi.venue.Venue;

import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Entity
@Table(name = "event")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Getter
@Setter
public class Event extends BaseEntity {

    @Column(nullable = false, length = 100)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false, length = 50)
    private EventCategory category;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @ManyToMany
    @JoinTable(name = "event_performers", joinColumns = @JoinColumn(name = "event_id"), inverseJoinColumns = @JoinColumn(name = "performer_id"), uniqueConstraints = @UniqueConstraint(name = "uk_event_performer", columnNames = {"event_id", "performer_id"}))
    @Setter(AccessLevel.NONE)
    private final List<Performer> performers = new ArrayList<>();

    @OneToMany(mappedBy = "event", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("dateAndTime ASC")
    @Setter(AccessLevel.NONE)
    private final List<EventSchedule> schedules = new ArrayList<>();

    public Event(final String title, final EventCategory category, final String description, final String imageUrl) {
        this.title = title;
        this.category = category;
        this.description = description;
        this.imageUrl = imageUrl;
    }

    public boolean addPerformer(Performer performer) {
        return performers.add(performer);
    }

    public boolean removePerformer(Performer performer) {
        return performers.remove(performer);
    }

    public void clearPerformers() {
        performers.clear();
    }

    public List<Performer> getPerformers() {
        return Collections.unmodifiableList(performers);
    }

    public void addSchedule(
            final EventSchedule schedule
    ) {
        schedule.setEvent(this);
        schedules.add(schedule);
    }

    public boolean removeSchedule(
            final EventSchedule schedule
    ) {
        return schedules.remove(schedule);
    }

    public List<EventSchedule> getSchedules() {
        return Collections.unmodifiableList(
                schedules
        );
    }
}
