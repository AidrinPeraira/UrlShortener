@AGENTS.md

## Bruno API Collection

When you add, remove, or modify a controller endpoint — or change the shape of a request body or response — update the corresponding `.bru` file in `bruno/` (at the repo root). Add a new `.bru` file for new endpoints, and keep mock request bodies in sync with the current schemas.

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
        │   │   │   ├── token-service.interface.ts                   # ITokenService — abstract token issuing/rotation
        │   │   │   └── verification-token-repository.interface.ts   # IVerificationTokenRepository — token storage
        │   │   └── use-cases/
        │   │       ├── change-password.usecase.interface.ts          # IChangePasswordUseCase
        │   │       ├── forgot-password.usecase.interface.ts           # IForgotPasswordUseCase
        │   │       ├── login.usecase.interface.ts                   # ILoginUseCase
        │   │       ├── logout.usecase.interface.ts                  # ILogoutUseCase
        │   │       ├── refresh-token.usecase.interface.ts           # IRefreshTokenUseCase
        │   │       ├── reset-password.usecase.interface.ts          # IResetPasswordUseCase
        │   │       ├── signup.usecase.interface.ts                  # ISignupUseCase
        │   │       ├── verify-otp.usecase.interface.ts              # IVerifyOtpUseCase
        │   │       ├── resend-otp.usecase.interface.ts              # IResendOtpUseCase
        │   │       └── get-profile.usecase.interface.ts             # IGetProfileUseCase
        │   ├── dtos/
        │   │   ├── change-password.dto.ts       # ChangePasswordInput
        │   │   ├── forgot-password.dto.ts       # ForgotPasswordInput
        │   │   ├── login.dto.ts                 # LoginInput, LoginOutput
        │   │   ├── logout.dto.ts                # LogoutInput
        │   │   ├── refresh-token.dto.ts         # RefreshTokenInput
        │   │   ├── reset-password.dto.ts        # ResetPasswordInput
        │   │   ├── signup.dto.ts                # SignupInput
        │   │   ├── verify-otp.dto.ts            # VerifyOtpInput
        │   │   ├── resend-otp.dto.ts            # ResendOtpInput
        │   │   └── profile.dto.ts               # ProfileOutput
        │   └── use-cases/
        │       ├── change-password.usecase.ts   # ChangePasswordUseCase — verify current, update password
        │       ├── forgot-password.usecase.ts   # ForgotPasswordUseCase — generate reset token, send email
        │       ├── login.usecase.ts             # LoginUseCase — verify credentials, issue tokens
        │       ├── logout.usecase.ts            # LogoutUseCase — revoke refresh token
        │       ├── refresh-token.usecase.ts     # RefreshTokenUseCase — rotate token pair
        │       ├── reset-password.usecase.ts    # ResetPasswordUseCase — validate token, update password
        │       ├── signup.usecase.ts            # SignupUseCase — register user, hash password, send OTP
        │       ├── verify-otp.usecase.ts        # VerifyOtpUseCase — verify OTP, mark email verified
        │       ├── resend-otp.usecase.ts        # ResendOtpUseCase — regenerate and resend OTP
        │       └── get-profile.usecase.ts       # GetProfileUseCase — retrieve authenticated user's profile
        │
        ├── presentation/             # HTTP layer — controllers, Zod request schemas
        │   ├── auth.controller.ts           # AuthController — all local auth endpoints
        │   ├── profile.controller.ts        # ProfileController — GET /api/users/me
        │   └── schemas/
        │       ├── change-password.schema.ts # Zod schema for POST /api/auth/change-password
        │       ├── forgot-password.schema.ts # Zod schema for POST /api/auth/forgot-password
        │       ├── login.schema.ts          # Zod schema for POST /api/auth/login
        │       ├── logout.schema.ts         # Zod schema for POST /api/auth/logout
        │       ├── refresh-token.schema.ts  # Zod schema for POST /api/auth/refresh
        │       ├── reset-password.schema.ts # Zod schema for POST /api/auth/reset-password
        │       ├── signup.schema.ts         # Zod schema for POST /api/auth/signup
        │       ├── verify-otp.schema.ts     # Zod schema for POST /api/auth/verify-otp
        │       └── resend-otp.schema.ts     # Zod schema for POST /api/auth/resend-otp
        │
        └── infrastructure/          # External system implementations
            ├── adapters/
            │   ├── hasher.service.ts            # HasherService — bcrypt + SHA-256 IHasherService impl
            │   ├── mailer.service.ts            # MailerService — @nestjs/mail IMailerService adapter
            │   └── token.service.ts             # TokenServiceAdapter — @nestjs/authentication ITokenService adapter
            ├── providers/
            │   └── jwt-bearer.provider.ts       # JwtAuth — validates JWT access tokens on requests
            ├── mail/
            │   ├── verification.mail.ts         # VerificationMail — OTP email Mailable
            │   └── password-reset.mail.ts       # PasswordResetMail — password reset Mailable
            └── persistence/
                ├── refresh-token.store.ts                   # DrizzleRefreshTokenStore — RefreshTokenStore for @nestjs/authentication
                ├── user.repository.ts                       # UserRepository — Drizzle IUserRepository impl
                └── verification-token.repository.ts         # VerificationTokenRepository — Drizzle impl
```

> **Note:** Files yet to be created: Google OAuth use cases + controllers.

> **Maintenance:** When you create, move, or delete a file under `src/`, update the project structure tree above to reflect the change.
