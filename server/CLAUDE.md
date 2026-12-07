@AGENTS.md

## Code Style

Add JSDoc comments to all classes and public methods. Include `@param` and `@returns` tags — these show up in IDE hover tooltips. Keep descriptions brief: one line for the summary, one line per param/return. Explain the contract (what the caller needs to know), not the implementation.

## Naming Conventions

- Abstract classes that act as interfaces must be prefixed with `I` (e.g. `IUserRepository`, `IHasherService`, `ISignupUseCase`).
- Interface files use the pattern `<name>.interface.ts` (e.g. `user-repository.interface.ts`, `hasher.interface.ts`, `signup.usecase.interface.ts`).

## Project Structure

```
src/
├── main.ts                          # App bootstrap — creates NestJS app, listens on PORT
├── app.module.ts                    # Root module — imports all feature modules, DrizzleModule, ConfigModule
├── app.controller.ts                # Root health/sample controller
├── app.service.ts                   # Root sample service
│
├── db/
│   ├── schema.ts                    # Drizzle table definitions (users, verification_tokens, enums)
│   └── database.ts                  # Database type export for DI
│
└── modules/
    └── auth/                        # Authentication feature module
        ├── domain/                  # Core business rules — no framework dependencies
        │   ├── entities/
        │   │   └── user.entity.ts   # User domain entity with factory methods
        │   └── value-objects/
        │       ├── email.vo.ts      # Validated email address
        │       └── password.vo.ts   # Password strength rules (plain text, pre-hash)
        │
        ├── application/             # Use cases, interfaces, DTOs — depends only on domain
        │   ├── interfaces/
        │   │   ├── repositories/
        │   │   │   └── user-repository.interface.ts                 # IUserRepository — abstract persistence contract
        │   │   ├── ports/
        │   │   │   ├── hasher.interface.ts                          # IHasherService — abstract password hashing
        │   │   │   ├── mailer.interface.ts                          # IMailerService — abstract email sending
        │   │   │   └── verification-token-repository.interface.ts   # IVerificationTokenRepository — token storage
        │   │   └── use-cases/
        │   │       ├── signup.usecase.interface.ts                  # ISignupUseCase
        │   │       ├── verify-otp.usecase.interface.ts              # IVerifyOtpUseCase
        │   │       └── resend-otp.usecase.interface.ts              # IResendOtpUseCase
        │   ├── dtos/
        │   │   ├── signup.dto.ts                # SignupInput
        │   │   ├── verify-otp.dto.ts            # VerifyOtpInput
        │   │   └── resend-otp.dto.ts            # ResendOtpInput
        │   └── use-cases/
        │       ├── signup.usecase.ts            # SignupUseCase — register user, hash password, send OTP
        │       ├── verify-otp.usecase.ts        # VerifyOtpUseCase — verify OTP, mark email verified
        │       └── resend-otp.usecase.ts        # ResendOtpUseCase — regenerate and resend OTP
        │
        └── infrastructure/          # External system implementations
            ├── adapters/
            │   └── hasher.service.ts            # PasswordHasherService — bcrypt IHasherService impl
            └── persistence/
                └── user.repository.ts           # UserRepository — Drizzle IUserRepository impl
```

> **Note:** Files yet to be created as the signup flow progresses: use cases (`application/use-cases/`), DTOs (`application/dtos/`), Drizzle schemas and implementations (`infrastructure/`), controllers (`presentation/`), and the auth module.

> **Maintenance:** When you create, move, or delete a file under `src/`, update the project structure tree above to reflect the change.
