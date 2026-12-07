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

## Module Resolution

All packages use `moduleResolution: "nodenext"` and `module: "nodenext"` — except the client app code (`tsconfig.app.json`), which uses `bundler` because Vite handles resolution. The shared package must use `nodenext` so its declarations are compatible with the server (which runs on Node with no bundler). All relative imports in `server/` and `shared/` must use `.js` extensions.

## Working in the Monorepo

Run commands from within each package directory, or from the root using `pnpm --filter <package>` (e.g., `pnpm --filter @url-shortener/server dev`).
