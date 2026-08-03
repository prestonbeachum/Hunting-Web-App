# Architecture

Waypoint is organized as a split frontend/backend application.

- Frontend: Next.js, React, Tailwind, shadcn/ui
- Backend: Spring Boot, Java 21, REST API
- Database: PostgreSQL

The frontend owns the user experience and local workspace interactions. The backend will provide the API surface that persists and coordinates hunt data. The database will store the shared source of truth for structured hunt records.
