# CLAUDE.md

## Project Overview

URL Shortener — a monorepo with three pnpm workspaces: `client/`, `server/`, and `shared/`.

## Package Manager

Use **pnpm** exclusively. Do not use npm or yarn.

## Monorepo Structure

- `client/` — Frontend (React + Vite). See `client/CLAUDE.md` for frontend-specific instructions.
- `server/` — Backend (NestJS). See `server/CLAUDE.md` for backend-specific instructions.
- `shared/` — Shared types and utilities used by both client and server.

## Working in the Monorepo

Run commands from within each package directory, or from the root using `pnpm --filter <package>` (e.g., `pnpm --filter server dev`).
