# Client — CLAUDE.md

## Tech Stack

- React 19 + Vite 8
- TypeScript (bundler module resolution)
- Tailwind CSS v4 + shadcn (radix-luma style, stone base)
- react-router (routing)
- axios (HTTP client)
- @tanstack/react-query (server state)
- react-hook-form + @hookform/resolvers (forms with zod)
- zustand (auth store)
- recharts (analytics charts)
- sonner (toast notifications)
- lucide-react (icons)

## Project Structure

```
src/
├── main.tsx
├── App.tsx
├── index.css
├── router.tsx                       # Route definitions, protected/public route guards
│
├── components/
│   ├── ui/                          # shadcn components (do not edit manually)
│   │   ├── avatar.tsx
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── field.tsx
│   │   ├── input.tsx
│   │   ├── input-group.tsx
│   │   ├── input-otp.tsx
│   │   ├── label.tsx
│   │   ├── popover.tsx
│   │   ├── select.tsx
│   │   ├── separator.tsx
│   │   ├── sonner.tsx
│   │   ├── spinner.tsx
│   │   ├── table.tsx
│   │   ├── tabs.tsx
│   │   └── textarea.tsx
│   ├── layout/
│   │   ├── app-layout.tsx           # Authenticated shell: header + content area
│   │   └── auth-layout.tsx          # Centered card layout for auth pages
│   └── theme-provider.tsx           # Dark/light mode provider
│
├── features/
│   ├── auth/
│   │   ├── components/
│   │   │   ├── login-form.tsx
│   │   │   ├── signup-form.tsx
│   │   │   ├── otp-form.tsx
│   │   │   ├── forgot-password-form.tsx
│   │   │   └── reset-password-form.tsx
│   │   ├── pages/
│   │   │   ├── login-page.tsx
│   │   │   ├── signup-page.tsx
│   │   │   ├── verify-otp-page.tsx
│   │   │   ├── forgot-password-page.tsx
│   │   │   └── reset-password-page.tsx
│   │   ├── api.ts                   # Auth API calls
│   │   └── auth-store.ts            # Zustand store: access token (memory), user state
│   │
│   ├── links/
│   │   ├── components/
│   │   │   ├── create-link-form.tsx  # Inline URL shortening form
│   │   │   ├── links-table.tsx      # Paginated table with search/filter
│   │   │   ├── link-actions.tsx     # Activate/deactivate/delete dropdown
│   │   │   ├── clicks-chart.tsx     # Clicks over time (area chart)
│   │   │   ├── referrers-chart.tsx  # Top referrers (horizontal bar chart)
│   │   │   ├── browsers-chart.tsx   # Browser breakdown (donut chart)
│   │   │   └── countries-chart.tsx  # Country breakdown (horizontal bar chart)
│   │   ├── pages/
│   │   │   ├── home-page.tsx        # Create URL form + links table
│   │   │   └── link-detail-page.tsx # Single link analytics
│   │   └── api.ts                   # Links API calls
│   │
│   └── settings/
│       ├── components/
│       │   ├── profile-card.tsx     # Read-only profile display
│       │   └── change-password-form.tsx
│       ├── pages/
│       │   └── settings-page.tsx
│       └── api.ts                   # Users API calls
│
├── lib/
│   ├── api-client.ts                # Axios instance, token interceptor, silent 401 refresh
│   ├── tokens.ts                    # Refresh token cookie helpers (get/set/remove)
│   └── utils.ts                     # shadcn cn() utility
│
└── hooks/
    └── use-auth.ts                  # Convenience hook over auth store
```

> **Maintenance:** Update this tree whenever you add, move, or delete a file under `src/`.

## Pages

### Public (auth) — use `auth-layout.tsx`
| Page             | Route                  | Description                                       |
| ---------------- | ---------------------- | ------------------------------------------------- |
| Login            | `/login`               | Email/password form, links to signup/forgot        |
| Signup           | `/signup`              | Name/email/password, redirects to verify OTP       |
| Verify OTP       | `/verify-otp`          | 6-digit input, email from router state, resend btn |
| Forgot Password  | `/forgot-password`     | Email input, sends reset link                      |
| Reset Password   | `/reset-password`      | Token from URL query param, new + confirm password |

### Protected — use `app-layout.tsx`
| Page             | Route                  | Description                                       |
| ---------------- | ---------------------- | ------------------------------------------------- |
| Home             | `/`                    | Create URL form at top + links table below         |
| Link Detail      | `/links/:id`           | Link info + analytics charts                       |
| Settings         | `/settings`            | Read-only profile + change password (local only)   |

### Routing rules
- `/` is the home page (create + list).
- Unauthenticated users hitting a protected route are redirected to `/login`.
- Authenticated users hitting an auth route are redirected to `/`.

## Conventions

### File naming
- **kebab-case** for all files and folders (e.g. `create-link-form.tsx`, not `CreateLinkForm.tsx`).
- **PascalCase** for component exports.

### Components
- Reuse shadcn components (`@/components/ui/*`) as much as possible. Do not create custom styled primitives when a shadcn component exists.
- Use the default shadcn styles and theme variables already configured. Do not override shadcn component internals.
- Feature components live in `features/<feature>/components/`. Shared components live in `components/`.
- Each page component lives in `features/<feature>/pages/` and composes the feature's components.

### shadcn conventions (radix-luma)
- Forms use `FieldGroup` + `Field` + `FieldLabel` + `FieldError` from `@/components/ui/field`. Never raw divs for form layout.
- Use `gap-*` for spacing, never `space-y-*` or `space-x-*`.
- Use `size-*` when width and height are equal.
- Icons in buttons use `data-icon="inline-start"` or `data-icon="inline-end"`. No sizing classes on icons inside components.
- Use `data-invalid` on `Field`, `aria-invalid` on the control for validation states.
- Use `Spinner` + `disabled` for button loading states.
- Use `toast()` from `sonner` for notifications.

### Forms
- Always use `react-hook-form` with `zodResolver` and the Zod schemas from `@url-shortener/shared`.
- For schemas with `.transform()` (resetPassword, changePassword), use the `Form` type for form state and the `Input` type for the API call.

### API layer
- All HTTP calls go through the shared axios instance in `lib/api-client.ts`.
- Each feature has its own `api.ts` that exports functions returning typed promises using shared output types.
- API functions return the unwrapped `payload` from `ApiResponse<T>`, not the raw axios response.
- Use `@tanstack/react-query` for all data fetching — queries for GETs, mutations for POST/PATCH/DELETE.
- Query keys follow the pattern `['feature', ...params]` (e.g. `['links', { page, status }]`).

### Auth & tokens
- **Access token** is stored in zustand (memory only, no persistence).
- **Refresh token** is stored in a cookie via `js-cookie` (set by the client from the JSON response, with `SameSite: Strict` and `Secure` in production).
- The axios request interceptor injects the access token as `Authorization: Bearer <token>`.
- On 401, the response interceptor attempts a silent refresh using the refresh token cookie. If refresh fails, clear the store + cookie and redirect to `/login`.
- Logout calls the API and then clears the store + cookie.

### Error handling
- Use `sonner` toasts for user-facing error/success messages.
- API errors are caught in react-query's `onError` or mutation error handlers — do not use try/catch in components.

### Shared package
- Import validation schemas and types from `@url-shortener/shared` — never duplicate them in the client.
- After any change to `shared/`, rebuild with `pnpm --filter @url-shortener/shared build`.

## Dev Commands

```sh
pnpm dev              # Start Vite dev server
pnpm build            # Type-check + build
pnpm typecheck        # Type-check only
pnpm lint             # ESLint
pnpm format           # Prettier
```
