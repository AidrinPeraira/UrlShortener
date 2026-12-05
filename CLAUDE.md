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

## Working in the Monorepo

Run commands from within each package directory, or from the root using `pnpm --filter <package>` (e.g., `pnpm --filter server dev`).
