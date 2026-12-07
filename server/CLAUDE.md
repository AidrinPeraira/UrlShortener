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
        ├── auth.module.ts               # AuthModule — wires use cases, repos, adapters, MailModule w/ Resend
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
        ├── presentation/             # HTTP layer — controllers, Zod request schemas
        │   ├── auth.controller.ts           # AuthController — signup, verify-otp, resend-otp
        │   └── schemas/
        │       ├── signup.schema.ts         # Zod schema for POST /api/auth/signup
        │       ├── verify-otp.schema.ts     # Zod schema for POST /api/auth/verify-otp
        │       └── resend-otp.schema.ts     # Zod schema for POST /api/auth/resend-otp
        │
        └── infrastructure/          # External system implementations
            ├── adapters/
            │   ├── hasher.service.ts            # HasherService — bcrypt + SHA-256 IHasherService impl
            │   └── mailer.service.ts            # MailerService — @nestjs/mail IMailerService adapter
            ├── mail/
            │   ├── verification.mail.ts         # VerificationMail — OTP email Mailable
            │   └── password-reset.mail.ts       # PasswordResetMail — password reset Mailable
            └── persistence/
                ├── user.repository.ts                       # UserRepository — Drizzle IUserRepository impl
                └── verification-token.repository.ts         # VerificationTokenRepository — Drizzle impl
```

> **Note:** Files yet to be created as the auth flow progresses: login, logout, forgot-password, reset-password, change-password, refresh, and Google OAuth use cases + controllers.

> **Maintenance:** When you create, move, or delete a file under `src/`, update the project structure tree above to reflect the change.
