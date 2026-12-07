# URL Shortener

A full-stack, authenticated URL shortening web application. Registered users can generate, manage, and retrieve shortened URLs with click analytics and link expiration.

## Features

- **Authentication** — Email/password signup and login with JWT-based stateless auth
- **URL Shortening** — Submit long URLs and get unique Base62-encoded short codes
- **URL Redirection** — Resolve short codes with 301 redirects
- **Click Analytics** — Track clicks with referrer, user agent, and IP data
- **Link Management** — View, manage, and expire shortened links
- **Caching** — Redis-backed LRU cache for fast URL lookups

## Tech Stack

| Layer    | Technology                                  |
| -------- | ------------------------------------------- |
| Frontend | React, Vite, Shadcn/ui, Tailwind, Zustand  |
| Backend  | NestJS, Drizzle ORM, PostgreSQL (Neon)      |
| Infra    | Redis, BullMQ, JWT, Passport                |
| Language | TypeScript (end-to-end)                     |

## Project Structure

```
├── client/            # React SPA (Vite)
├── server/            # NestJS API
├── shared/            # Shared types, schemas, and DTOs
└── docs/              # Design documents and diagrams
```

## Documentation

- [Problem Statement](docs/problem-statement.md) — Project objectives and requirements
- [System Architecture](docs/system-architecture.md) — Working principle, capacity estimates, and high-level design
- [API Endpoints](docs/api-endpoints.md) — Complete endpoint reference with request/response shapes
- [Database Design](docs/database-design.md) — ERD, table definitions, indexes, and Redis keys
- [Codebase Architecture](docs/codebase-architecture.md) — Tech choices, project structure, and clean architecture layers
- [Agent Architecture](docs/agent-architecture.md) — Claude Code configuration and skills setup
