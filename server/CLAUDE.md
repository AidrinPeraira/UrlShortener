@AGENTS.md

## Code Style

Add JSDoc comments to all classes and public methods. Include `@param` and `@returns` tags — these show up in IDE hover tooltips. Keep descriptions brief: one line for the summary, one line per param/return. Explain the contract (what the caller needs to know), not the implementation.

## Project Structure

```
src/
├── main.ts                          # App bootstrap — creates NestJS app, listens on PORT
├── app.module.ts                    # Root module — imports all feature modules
├── app.controller.ts                # Root health/sample controller
├── app.service.ts                   # Root sample service
│
└── modules/
    └── auth/                        # Authentication feature module
        ├── auth.module.ts           # Wires providers, binds interfaces to implementations
        │
        ├── domain/                  # Core business rules — no framework dependencies
        │   ├── entities/
        │   │   └── user.entity.ts   # User domain entity with factory methods
        │   ├── value-objects/
        │   │   ├── email.vo.ts      # Validated email address
        │   │   └── password.vo.ts   # Password strength rules (plain text, pre-hash)
        │   └── repositories/
        │       └── user-repository.interface.ts  # Abstract persistence contract
        │
        ├── application/             # Use cases and ports — depends only on domain
        │   ├── use-cases/
        │   │   └── signup.use-case.ts
        │   ├── ports/
        │   │   └── hasher.interface.ts           # Abstract password hashing contract
        │   └── dtos/
        │       └── signup.dto.ts
        │
        ├── infrastructure/          # External system implementations
        │   ├── persistence/
        │   │   ├── typeorm-user.entity.ts        # TypeORM entity (ORM decorators)
        │   │   ├── user-repository.impl.ts       # Implements domain repository interface
        │   │   └── user.mapper.ts                # Maps domain entity ↔ ORM entity
        │   └── services/
        │       └── bcrypt-hasher.service.ts      # Implements hasher interface
        │
        └── presentation/            # HTTP layer — routes, pipes, status codes
            └── auth.controller.ts
```

> **Note:** Domain files (`domain/`) are currently at `src/modules/domain/` and will move into `src/modules/auth/domain/` once the auth module is wired up. Update this map as the project evolves.
