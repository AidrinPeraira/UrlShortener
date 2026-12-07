# Codebase Architecture

The entire codebase is written in **TypeScript** across both frontend and backend. Shared schemas (validation schemas, DTOs, common types) live in a `shared/` directory to ensure type safety and consistency between the client and server.

## Project Structure

```
├── frontend/          # React SPA
├── backend/           # NestJS API
├── shared/            # Shared schemas, DTOs, and types
└── docs/              # Documentation and diagrams
```

## Frontend

| Concern          | Choice               | Rationale                                                                                                                  |
| ---------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Framework        | React + Vite         | No SSR needed — all pages are behind auth with no public/SEO content. Vite provides a fast dev server with minimal config. |
| Styling          | Shadcn/ui + Tailwind | Pre-built, accessible components with Tailwind for custom styling. Consistent design with minimal effort.                  |
| State Management | Zustand              | Lightweight and simple. No boilerplate compared to Redux. Sufficient for auth state, UI state, and cached data.            |
| HTTP Client      | Axios                | Interceptors for attaching JWT tokens and handling auth errors globally.                                                   |
| Language         | TypeScript           | Shared types with backend ensure end-to-end type safety.                                                                   |

## Backend

The backend follows **Clean Architecture** with four distinct layers:

| Layer              | Responsibility                             | Examples                                       |
| ------------------ | ------------------------------------------ | ---------------------------------------------- |
| **Presentation**   | HTTP interface — request/response handling | Controllers, Guards, Decorators, Pipes         |
| **Application**    | Business logic orchestration               | Use Cases, Services, DTOs                      |
| **Domain**         | Core business rules and contracts          | Entities, Value Objects, Repository Interfaces |
| **Infrastructure** | External system implementations            | Drizzle Repos, Redis, BullMQ, Passport         |

Dependencies point inward: Infrastructure → Application → Domain. The Domain layer has no external dependencies.

| Concern   | Choice               | Rationale                                                                                                 |
| --------- | -------------------- | --------------------------------------------------------------------------------------------------------- |
| Framework | NestJS               | Modular architecture, built-in DI, decorators, and guards align naturally with clean architecture layers. |
| Database  | Neon PostgreSQL + Drizzle ORM | Serverless Postgres (Neon) with Drizzle for type-safe queries. Standard PostgreSQL aggregation (`date_trunc`, materialized views) for time-series stats. |
| Caching   | Redis                | LRU cache for URL lookups, token blacklisting, and BullMQ backing store.                                  |
| Queue     | BullMQ               | Async click-event processing with batch inserts into PostgreSQL.                                          |
| Auth      | `@nestjs/jwt`        | Email/password with stateless JWT-based auth. OAuth can be added later.                                   |
| Language  | TypeScript           | Shared types with frontend ensure end-to-end type safety.                                                 |
