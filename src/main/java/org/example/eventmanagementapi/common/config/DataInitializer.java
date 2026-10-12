package org.example.eventmanagementapi.common.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.eventmanagementapi.building.Building;
import org.example.eventmanagementapi.building.BuildingRepository;
import org.example.eventmanagementapi.event.Event;
import org.example.eventmanagementapi.event.EventCategory;
import org.example.eventmanagementapi.event.EventRepository;
import org.example.eventmanagementapi.eventSchedule.EventSchedule;
import org.example.eventmanagementapi.eventSchedule.EventScheduleRepository;
import org.example.eventmanagementapi.performer.Performer;
import org.example.eventmanagementapi.performer.PerformerRepository;
import org.example.eventmanagementapi.user.Role;
import org.example.eventmanagementapi.user.User;
import org.example.eventmanagementapi.user.UserRepository;
import org.example.eventmanagementapi.venue.Venue;
import org.example.eventmanagementapi.venue.VenueRepository;
import org.jspecify.annotations.NonNull;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BuildingRepository buildingRepository;
    private final VenueRepository venueRepository;
    private final PerformerRepository performerRepository;
    private final EventRepository eventRepository;
    private final EventScheduleRepository eventScheduleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(final String @NonNull ... args) {

        if (userRepository.count() == 0) {

            log.info("Empty database detected. Seeding initial dummy data...");

            // 1. ADMIN
            userRepository.save(new User("System", "Admin", "admin@example.com", passwordEncoder.encode("Admin123!"), Role.ROLE_ADMIN));

            // 2. THEATRE EVENT
            final Building theatreBuilding = buildingRepository.save(new Building("Tears and Laughter Theatre", "Sofia", "ul. Rakovski 127"));

            final Venue theatreVenue = venueRepository.save(new Venue("Main Stage", 450, theatreBuilding));

            final Performer actor = performerRepository.save(new Performer("Petar Petrov"));

            final Event theatreEvent = new Event("Don't Bet on the Brits!", EventCategory.THEATRE, "A hilarious contemporary comedy following three lifelong friends.", "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=800&q=80");

            theatreEvent.addPerformer(actor);

            final Event savedTheatreEvent = eventRepository.save(theatreEvent);

            eventScheduleRepository.save(new EventSchedule(savedTheatreEvent, theatreVenue, LocalDateTime.now(ZoneOffset.UTC).plusDays(15), new BigDecimal("15.00")));

            // 3. CONCERT EVENT
            final Building joyStationBuilding = buildingRepository.save(new Building("Joy Station Complex", "Sofia", "Studentski Grad"));

            final Venue joyStationVenue = venueRepository.save(new Venue("Main Hall", 800, joyStationBuilding));

            final Performer band = performerRepository.save(new Performer("The Subsonic Band"));

            final Event concertEvent = new Event("Arctic Monkeys Tribute Night", EventCategory.CONCERT, "Get ready for an electric night celebrating Sheffield's finest indie-rock catalogue.", "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80");

            concertEvent.addPerformer(band);

            final Event savedConcertEvent = eventRepository.save(concertEvent);

            eventScheduleRepository.save(new EventSchedule(savedConcertEvent, joyStationVenue, LocalDateTime.now(ZoneOffset.UTC).plusDays(20), new BigDecimal("25.00")));

            // 4. MUSICAL EVENT
            final Building musicalBuilding = buildingRepository.save(new Building("National Musical Theatre", "Sofia", "ul. Panayot Volov 3"));

            final Venue musicalVenue = venueRepository.save(new Venue("Grand Stage", 600, musicalBuilding));

            final Performer singer = performerRepository.save(new Performer("Hristo Sarafov"));

            final Event musicalEvent = new Event("The Phantom of the Opera", EventCategory.MUSICAL, "Andrew Lloyd Webber's worldwide musical phenomenon.", "https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=800&q=80");

            musicalEvent.addPerformer(singer);

            final Event savedMusicalEvent = eventRepository.save(musicalEvent);

            eventScheduleRepository.save(new EventSchedule(savedMusicalEvent, musicalVenue, LocalDateTime.now(ZoneOffset.UTC).plusDays(25), new BigDecimal("32.00")));

            log.info("Database seeding completed successfully.");
        }
    }
}