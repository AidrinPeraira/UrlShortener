# API Endpoints

Base URL: `/api` (except redirect, which is at the root)

---

## Health

| Method | Path           | Auth | Description          |
| ------ | -------------- | ---- | -------------------- |
| GET    | `/api/health`  | No   | Liveness/readiness check |

---

## Authentication — `/api/auth`

| #  | Method | Path                        | Auth | Description                                      |
| -- | ------ | --------------------------- | ---- | ------------------------------------------------ |
| 1  | POST   | `/api/auth/signup`          | No   | Register a new account with email and password    |
| 2  | POST   | `/api/auth/login`           | No   | Login with email/password, returns access + refresh tokens |
| 3  | POST   | `/api/auth/logout`          | Yes  | Logout and blacklist the current token in Redis   |
| 4  | POST   | `/api/auth/verify-otp`      | No   | Verify email address using OTP sent after signup  |
| 5  | POST   | `/api/auth/resend-otp`      | No   | Resend OTP verification email                     |
| 6  | POST   | `/api/auth/forgot-password` | No   | Send a password-reset link/token to email         |
| 7  | POST   | `/api/auth/reset-password`  | No   | Reset password using the token from the email     |
| 8  | POST   | `/api/auth/change-password` | Yes  | Change password while logged in (requires current password) |
| 9  | GET    | `/api/auth/google`          | No   | Initiate Google OAuth2 flow (redirect to Google)  |
| 10 | GET    | `/api/auth/google/callback` | No   | Google OAuth2 callback — issues tokens on success |
| 11 | POST   | `/api/auth/refresh`         | No   | Exchange a valid refresh token for a new access token |

### Request / Response Details

**POST `/api/auth/signup`**
```
Request:  { name: string, email: string, password: string }
Response: { message: string }
```
Triggers OTP email for verification.

**POST `/api/auth/login`**
```
Request:  { email: string, password: string }
Response: { accessToken: string, refreshToken: string, user: { id, name, email } }
```
Returns 401 if email is not verified.

**POST `/api/auth/logout`**
```
Headers:  Authorization: Bearer <accessToken>
Response: { message: string }
```
Adds the token to the Redis blacklist.

**POST `/api/auth/verify-otp`**
```
Request:  { email: string, otp: string }
Response: { message: string }
```

**POST `/api/auth/resend-otp`**
```
Request:  { email: string }
Response: { message: string }
```
Rate-limited. Returns success even if the email doesn't exist (prevents enumeration).

**POST `/api/auth/forgot-password`**
```
Request:  { email: string }
Response: { message: string }
```
Always returns success (prevents email enumeration).

**POST `/api/auth/reset-password`**
```
Request:  { token: string, newPassword: string }
Response: { message: string }
```

**POST `/api/auth/change-password`**
```
Headers:  Authorization: Bearer <accessToken>
Request:  { currentPassword: string, newPassword: string }
Response: { message: string }
```

**POST `/api/auth/refresh`**
```
Request:  { refreshToken: string }
Response: { accessToken: string, refreshToken: string }
```
Issues a new token pair and rotates the refresh token.

---

## URLs — `/api/urls`

All endpoints require authentication.

| #  | Method | Path                          | Description                                |
| -- | ------ | ----------------------------- | ------------------------------------------ |
| 12 | POST   | `/api/urls`                   | Shorten a new URL                          |
| 13 | GET    | `/api/urls`                   | List all URLs for the authenticated user   |
| 14 | GET    | `/api/urls/:id`               | Get details of a single URL                |
| 15 | PATCH  | `/api/urls/:id/activate`      | Activate a deactivated URL                 |
| 16 | PATCH  | `/api/urls/:id/deactivate`    | Deactivate a URL (stops redirects)         |
| 17 | DELETE | `/api/urls/:id`               | Soft-delete a URL                          |

### Request / Response Details

**POST `/api/urls`**
```
Request:  { longUrl: string, expiresAt?: string (ISO 8601) }
Response: { id: string, longUrl: string, shortCode: string, shortUrl: string, status: string, createdAt: string, expiresAt: string | null }
```
Validates URL format. `expiresAt` is optional — links without it don't expire.

**GET `/api/urls`**
```
Query:    ?page=1&limit=10&status=active|inactive&search=example
Response: { data: Url[], meta: { page, limit, total, totalPages } }
```
Paginated. Filterable by status and searchable by long URL.

**GET `/api/urls/:id`**
```
Response: { id, longUrl, shortCode, shortUrl, status, createdAt, expiresAt, totalClicks }
```
Returns 404 if the URL doesn't belong to the user.

**PATCH `/api/urls/:id/activate`**
```
Response: { id, status: "active", message: string }
```

**PATCH `/api/urls/:id/deactivate`**
```
Response: { id, status: "inactive", message: string }
```

**DELETE `/api/urls/:id`**
```
Response: { message: string }
```
Soft-delete — the record is retained but the short code stops resolving.

---

## Redirect — Root Level

| #  | Method | Path             | Auth | Description                              |
| -- | ------ | ---------------- | ---- | ---------------------------------------- |
| 18 | GET    | `/:shortCode`    | No   | Resolve short code → 301 redirect to long URL |

Returns 301 with `Location` header. Enqueues a click event to BullMQ for async stats recording. Returns 404 for unknown, expired, or deactivated codes.

---

## Analytics — `/api/analytics`

All endpoints require authentication. Users can only view stats for their own URLs.

| #  | Method | Path                          | Description                                   |
| -- | ------ | ----------------------------- | --------------------------------------------- |
| 19 | GET    | `/api/analytics/summary`      | Aggregate stats across all of the user's URLs  |
| 20 | GET    | `/api/analytics/urls/:id`     | Detailed click stats for a single URL          |

### Request / Response Details

**GET `/api/analytics/summary`**
```
Query:    ?from=2026-01-01&to=2026-12-01
Response: {
  totalUrls: number,
  activeUrls: number,
  totalClicks: number,
  clicksOverTime: { date: string, clicks: number }[],
  topUrls: { id, shortCode, longUrl, clicks }[]
}
```

**GET `/api/analytics/urls/:id`**
```
Query:    ?from=2026-01-01&to=2026-12-01&granularity=day|hour
Response: {
  urlId: string,
  shortCode: string,
  totalClicks: number,
  clicksOverTime: { date: string, clicks: number }[],
  referrers: { referrer: string, count: number }[],
  browsers: { browser: string, count: number }[],
  countries: { country: string, count: number }[]
}
```
Leverages TimescaleDB `time_bucket` for efficient time-series aggregation.

---

## User — `/api/users`

All endpoints require authentication.

| #  | Method | Path              | Description                   |
| -- | ------ | ----------------- | ----------------------------- |
| 21 | GET    | `/api/users/me`   | Get current user's profile    |
| 22 | PATCH  | `/api/users/me`   | Update profile (name)         |

### Request / Response Details

**GET `/api/users/me`**
```
Response: { id, name, email, isVerified, authProvider, accountStatus, createdAt }
```

**PATCH `/api/users/me`**
```
Request:  { name?: string }
Response: { id, name, email, isVerified, authProvider, accountStatus, createdAt }
```

---

## Notes

- **Authentication**: All protected endpoints expect `Authorization: Bearer <accessToken>` header.
- **Error Responses**: All errors follow a consistent shape: `{ statusCode: number, message: string, error?: string }`.
- **Rate Limiting**: Applied globally, with stricter limits on auth endpoints (login, signup, OTP, forgot-password).
- **Pagination**: List endpoints return `meta` with `page`, `limit`, `total`, and `totalPages`.
- **Soft Deletes**: URL deletion is a soft-delete — the record remains for analytics history.
