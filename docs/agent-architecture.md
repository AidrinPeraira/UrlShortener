# Agent Architecture

The AI coding agent used for this project is **Claude Code**. The agent configuration lives alongside the codebase so that every session starts with full project context.

## Agent Configuration Files

```
├── CLAUDE.md                  # Global project instructions — loaded every session
├── frontend/
│   └── CLAUDE.md              # Frontend-specific conventions (React, Shadcn/ui, Zustand)
├── backend/
│   └── CLAUDE.md              # Backend-specific conventions (NestJS, Clean Architecture layers)
└── .claude/
    ├── settings.json          # Permissions and allowed commands
    └── skills/
        ├── *.md               # Reusable workflows invoked with /skill-name
        └── neon*/             # NeonDB skills (postgres, auth, functions, storage, AI gateway, realtime)
```

| File                    | Purpose                                                                 | When Loaded                    |
| ----------------------- | ----------------------------------------------------------------------- | ------------------------------ |
| Root `CLAUDE.md`        | Project overview, tech stack, coding standards, build/test/run commands | Every session                  |
| `frontend/CLAUDE.md`    | React component patterns, state management rules, styling conventions   | When working on frontend files |
| `backend/CLAUDE.md`     | Clean architecture layer rules, module structure, naming conventions    | When working on backend files  |
| `.claude/settings.json` | Pre-approved shell commands and tool permissions                        | Every session                  |
| `.claude/skills/*.md`   | Step-by-step workflows for repeated tasks (e.g., scaffolding a module)  | On-demand via `/skill-name`    |

## Skills

| Skill    | Purpose                                                           |
| -------- | ----------------------------------------------------------------- |
| `shadcn` | Scaffold and configure Shadcn/ui components in the frontend       |
| `nestjs` | Scaffold NestJS modules, controllers, and services in the backend |
| `neon*`  | NeonDB skills — postgres, auth, functions, storage, AI gateway, realtime. Each contributor runs `neon login && neon mcp --agent claude-code -y` once to set up the MCP server (key is per-developer, not committed). |
