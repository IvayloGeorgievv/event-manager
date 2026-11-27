# Event Management

Event Management is a full-stack application for discovering events and booking tickets for theatre performances, concerts, and musicals. Users can browse scheduled performances, select seats, and view their tickets. Administrators can manage events, schedules, venues, buildings, performers, and users. The project brings together Spring Boot and Angular to practice application structure, authentication, validation, persistence, and testing.

## Repository Structure

```text
backend/    Spring Boot REST API and backend tests
frontend/   Angular application and frontend tests
```

Each application has its own dependencies, configuration, and build commands.

## Backend

The API uses Java 21, Spring Boot, Spring Security, Spring Data JPA, PostgreSQL, and Redis. Authentication uses JWT access and refresh tokens, with Redis storing refresh tokens and token versions. MapStruct handles mapping between entities and DTOs.

### Structure

Code lives under `backend/src/main/java/org/example/eventmanagementapi/` and is grouped by feature:

- `auth/` and `user/` handle authentication and user management.
- `event/`, `eventSchedule/`, and `ticket/` handle events, performances, and bookings.
- `building/`, `venue/`, and `performer/` manage supporting event information.
- `common/` contains shared configuration, security, validation, models, and exception handling.

Controllers expose endpoints, services implement business rules, and repositories handle persistence. DTOs define request and response data. Tests are in `backend/src/test/`.

### Requirements and Configuration

- Java 21
- PostgreSQL
- Redis

Copy [backend/.env.example](backend/.env.example) to `backend/.env` and provide your database credentials and JWT signing secret. The template includes all environment variables referenced in [application.properties](backend/src/main/resources/application.properties), covering database access, JWT settings, and Redis configuration. JWT expiration values are in milliseconds.

## Frontend

The frontend uses Angular, TypeScript, and RxJS, with standalone components and signals for reactive UI state. It includes event browsing, seat selection, checkout, personal tickets, and administration screens.

### Structure

Within `frontend/src/app/`:

- `core/` contains route guards, the authentication interceptor, and shared data types.
- `features/` groups pages, services, models, and DTOs by application feature.
- `shared/` contains reusable components such as the header, footer, event cards, and carousels.

`app.routes.ts` defines navigation. API services communicate with the backend using the URL configured in `src/environments/environment.ts`.

### Requirements and Configuration

- Angular 22
- A compatible Node.js version and npm

The backend API URL is configured in [environment.ts](frontend/src/environments/environment.ts) and defaults to `http://localhost:8080/api`.
