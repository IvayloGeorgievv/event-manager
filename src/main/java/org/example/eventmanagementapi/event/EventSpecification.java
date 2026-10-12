package org.example.eventmanagementapi.event;

import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.example.eventmanagementapi.building.Building;
import org.example.eventmanagementapi.event.dto.EventFilterDTO;
import org.example.eventmanagementapi.eventSchedule.EventSchedule;
import org.example.eventmanagementapi.venue.Venue;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;

public final class EventSpecification {

    private EventSpecification() {
    }

    public static Specification<Event> withFilter(final EventFilterDTO filter, final boolean includeDeleted) {
        return (root, query, cb) -> {

            /*
             * An Event can have many schedules, therefore joining
             * schedules can create duplicate Event rows.
             */
            query.distinct(true);

            final List<Predicate> predicates = new ArrayList<>();

            if (!includeDeleted) {
                predicates.add(cb.isFalse(root.get("deleted")));
            }

            if (filter == null) {
                return cb.and(predicates.toArray(new Predicate[0]));
            }

            if (filter.category() != null) {
                predicates.add(cb.equal(root.get("category"), filter.category()));
            }

            final boolean requiresScheduleJoin = hasText(filter.city()) || hasText(filter.search()) || Boolean.TRUE.equals(filter.onlyAvailable()) || Boolean.TRUE.equals(filter.upcomingOnly());

            if (requiresScheduleJoin) {

                final Join<Event, EventSchedule> scheduleJoin = root.join("schedules", JoinType.INNER);

                final Join<EventSchedule, Venue> venueJoin = scheduleJoin.join("venue", JoinType.INNER);

                final Join<Venue, Building> buildingJoin = venueJoin.join("building", JoinType.INNER);

                /*
                 * Normal customer-facing queries should not
                 * consider soft-deleted schedules.
                 */
                predicates.add(cb.isFalse(scheduleJoin.get("deleted")));

                if (hasText(filter.city())) {

                    predicates.add(cb.equal(cb.lower(buildingJoin.get("city")), filter.city().trim().toLowerCase()));
                }

                if (hasText(filter.search())) {

                    final String pattern = "%" + filter.search().trim().toLowerCase() + "%";

                    final Predicate titleMatch = cb.like(cb.lower(root.get("title")), pattern);

                    final Predicate venueMatch = cb.like(cb.lower(venueJoin.get("name")), pattern);

                    predicates.add(cb.or(titleMatch, venueMatch));
                }

                if (Boolean.TRUE.equals(filter.onlyAvailable())) {

                    /*
                     * For now availability means:
                     * - schedule exists
                     * - schedule is in the future
                     *
                     * Exact seat availability depends on Ticket
                     * counts and should not be coupled into this
                     * Event specification.
                     */
                    predicates.add(cb.greaterThan(scheduleJoin.get("dateAndTime"), LocalDateTime.now(ZoneOffset.UTC)));

                } else if (Boolean.TRUE.equals(filter.upcomingOnly())) {

                    predicates.add(cb.greaterThan(scheduleJoin.get("dateAndTime"), LocalDateTime.now(ZoneOffset.UTC)));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static boolean hasText(final String value) {
        return value != null && !value.isBlank();
    }
}