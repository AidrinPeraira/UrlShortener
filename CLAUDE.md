# CLAUDE.md

## Project Overview

URL Shortener — a monorepo with three pnpm workspaces: `client/`, `server/`, and `shared/`.

## Package Manager

Use **pnpm** exclusively. Do not use npm or yarn.

## Monorepo Structure

- `client/` — Frontend (React + Vite). See `client/CLAUDE.md` for frontend-specific instructions.
- `server/` — Backend (NestJS). See `server/CLAUDE.md` for backend-specific instructions.
- `shared/` — Shared types and utilities used by both client and server.

## Confirmation Required

Always confirm with the user before making changes — including file edits, installs, and shell commands. This applies even in auto mode. A brief "should I go ahead?" is enough; a detailed plan is not required unless the task is complex.

## Design References

When implementing a feature or making architectural decisions, consult these docs as needed:

- `docs/problem-statement.md` — Project objectives and requirements. Check when unsure whether a feature is in scope.
- `docs/system-architecture.md` — Capacity estimates, caching strategy, high-level design. Check when making infrastructure or scaling decisions.
- `docs/api-endpoints.md` — Full endpoint list with request/response shapes. Check when implementing or modifying any controller/route.
- `docs/database-design.md` — ERD, table definitions, indexes, enums, Redis keys. Check when writing entities, migrations, or queries.
- `docs/codebase-architecture.md` — Tech choices, project structure, clean architecture layers. Check when adding new modules or restructuring code.

## Shared Enums and Types

Never hardcode string union types (e.g. `'email_verification' | 'password_reset'`) — define them as enums in `shared/src/enums/` and import from `@url-shortener/shared`. If an enum or type is used by both client and server, or could be needed by multiple modules, it belongs in `shared/`. After adding or changing exports in `shared/`, rebuild it with `pnpm --filter @url-shortener/shared build`.

## Shared Validation Schemas and Response Types

Zod validation schemas for client-sent request data live in `shared/`, not in the server. Both client and server import them from `@url-shortener/shared`:

- **Client** uses schemas for form validation and inferred input types for form state.
- **Server** uses schemas in controller `@Body({ schema })` / `@Query({ schema })` decorators and inferred types in use cases.

Each schema exports the Zod object and a `z.infer` type (e.g. `signupSchema` + `SignupInput`). Schemas with `confirmPassword` (resetPassword, changePassword) use `.transform()` to strip it; they export both a `Form` type (with confirmPassword, for the client) and an `Input` type (without, for the server use case).

**API response/output types** (e.g. `LoginOutput`, `CreateLinkOutput`, `LinkDetailOutput`) are also in `shared/` as plain interfaces so the frontend can type API responses.

**Server-only DTOs** — input types that include `userId` or other server-injected fields — stay in the server's `application/dtos/` and extend the shared type:

```ts
import type { CreateLinkInput as CreateLinkBody } from '@url-shortener/shared';
export interface CreateLinkInput extends CreateLinkBody { userId: string; }
```

When adding a new endpoint:
1. Add the Zod schema + inferred input type in `shared/src/<module>/schemas.ts`.
2. Add the response/output interface in `shared/src/<module>/types.ts`.
3. If the use case needs server-only fields (e.g. `userId`), create a server DTO that extends the shared input type.
4. Rebuild shared: `pnpm --filter @url-shortener/shared build`.

## Shared Package — Project Structure

```
src/
├── index.ts                     # Barrel — re-exports all modules
│
├── enums/
│   ├── index.ts                 # Barrel for enums
│   ├── user.enums.ts            # AuthProvider, AccountStatus, TokenType
│   └── link.enums.ts            # LinkStatus
│
├── types/
│   ├── index.ts                 # Barrel for types
│   └── api-types.ts             # ApiResponse<T>, ok(), fail()
│
├── auth/
│   ├── index.ts                 # Barrel for auth
│   ├── schemas.ts               # Zod schemas: signup, login, logout, verifyOtp, resendOtp, forgotPassword, resetPassword, changePassword, refreshToken — plus inferred input types
│   └── types.ts                 # Output interfaces: LoginOutput, ProfileOutput, TokenPair
│
└── url/
    ├── index.ts                 # Barrel for url
    ├── schemas.ts               # Zod schemas: createLink, getLinks, getLinkByIdQuery, linkId — plus inferred input types
    └── types.ts                 # Output interfaces: CreateLinkOutput, LinkItemOutput, PaginationMeta, GetLinksOutput, LinkDetailOutput, UpdateLinkStatusOutput
```

> **Maintenance:** When you add, move, or delete a file under `shared/src/`, update the tree above to reflect the change.

## Module Resolution

All packages use `moduleResolution: "nodenext"` and `module: "nodenext"` — except the client app code (`tsconfig.app.json`), which uses `bundler` because Vite handles resolution. The shared package must use `nodenext` so its declarations are compatible with the server (which runs on Node with no bundler). All relative imports in `server/` and `shared/` must use `.js` extensions.

## Working in the Monorepo

Run commands from within each package directory, or from the root using `pnpm --filter <package>` (e.g., `pnpm --filter @url-shortener/server dev`).
