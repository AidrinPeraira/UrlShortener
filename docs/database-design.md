# Database Design

## ER Diagram

```mermaid
erDiagram
    users {
        UUID id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR password_hash "nullable — null for OAuth users"
        auth_provider_enum auth_provider "local | google"
        account_status_enum account_status "active | suspended"
        BOOLEAN is_verified
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }

    links {
        BIGINT id PK "auto-increment, used for Base62 encoding"
        UUID user_id FK
        VARCHAR long_url
        VARCHAR short_code UK
        link_status_enum status "active | inactive"
        TIMESTAMPTZ created_at
        TIMESTAMPTZ expires_at "nullable"
        TIMESTAMPTZ deleted_at "nullable — soft delete"
    }

    click_events {
        BIGINT id PK
        BIGINT link_id FK
        TIMESTAMPTZ clicked_at "TimescaleDB partition key"
        VARCHAR referrer "nullable"
        VARCHAR user_agent "nullable"
        INET ip_address "nullable"
    }

    verification_tokens {
        UUID id PK
        UUID user_id FK
        VARCHAR token_hash
        token_type_enum type "email_verification | password_reset"
        TIMESTAMPTZ expires_at
        TIMESTAMPTZ created_at
    }

    refresh_tokens {
        UUID id PK
        UUID user_id FK
        VARCHAR token_hash
        TIMESTAMPTZ expires_at
        TIMESTAMPTZ created_at
    }

    users ||--o{ links : "creates"
    users ||--o{ verification_tokens : "has"
    users ||--o{ refresh_tokens : "has"
    links ||--o{ click_events : "tracks"
```

---

## Table Definitions

### `users`

Stores registered accounts. OAuth users have a `null` password_hash.

| Column         | Type            | Constraints                | Notes                              |
| -------------- | --------------- | -------------------------- | ---------------------------------- |
| id             | UUID            | PK, default `gen_random_uuid()` |                                    |
| name           | VARCHAR(100)    | NOT NULL                   |                                    |
| email          | VARCHAR(255)    | NOT NULL, UNIQUE           | Lowercase, trimmed before storage  |
| password_hash  | VARCHAR(255)    | NULLABLE                   | Null for OAuth-only accounts       |
| auth_provider  | ENUM            | NOT NULL, default `local`  | `local` \| `google`               |
| account_status | ENUM            | NOT NULL, default `active` | `active` \| `suspended`            |
| is_verified    | BOOLEAN         | NOT NULL, default `false`  | Set `true` after OTP or OAuth      |
| created_at     | TIMESTAMPTZ     | NOT NULL, default `now()`  |                                    |
| updated_at     | TIMESTAMPTZ     | NOT NULL, default `now()`  | Updated via trigger or app logic   |

**Indexes:** `UNIQUE(email)`

---

### `links`

Stores shortened URLs. The auto-increment `id` is Base62-encoded to produce the `short_code`.

| Column     | Type            | Constraints                | Notes                              |
| ---------- | --------------- | -------------------------- | ---------------------------------- |
| id         | BIGINT          | PK, auto-increment         | Source for Base62 short code       |
| user_id    | UUID            | NOT NULL, FK → users(id)   |                                    |
| long_url   | VARCHAR(2048)   | NOT NULL                   | Validated URL format               |
| short_code | VARCHAR(7)      | NOT NULL, UNIQUE           | Base62-encoded `id`                |
| status     | ENUM            | NOT NULL, default `active` | `active` \| `inactive`             |
| created_at | TIMESTAMPTZ     | NOT NULL, default `now()`  |                                    |
| expires_at | TIMESTAMPTZ     | NULLABLE                   | Null = never expires               |
| deleted_at | TIMESTAMPTZ     | NULLABLE                   | Non-null = soft-deleted            |

**Indexes:** `UNIQUE(short_code)`, `INDEX(user_id)`, `INDEX(expires_at) WHERE deleted_at IS NULL` (for expiry cron)

---

### `click_events`

Records every redirect. Converted to a TimescaleDB hypertable partitioned on `clicked_at` for efficient time-range queries.

| Column     | Type            | Constraints                | Notes                              |
| ---------- | --------------- | -------------------------- | ---------------------------------- |
| id         | BIGINT          | PK, auto-increment         |                                    |
| link_id    | BIGINT          | NOT NULL, FK → links(id)   |                                    |
| clicked_at | TIMESTAMPTZ     | NOT NULL, default `now()`  | Hypertable partition column         |
| referrer   | VARCHAR(2048)   | NULLABLE                   |                                    |
| user_agent | VARCHAR(512)    | NULLABLE                   | Parsed at query time for browser/OS stats |
| ip_address | INET            | NULLABLE                   | Used for country lookup at query time |

**Hypertable:** `SELECT create_hypertable('click_events', 'clicked_at')`

**Indexes:** `INDEX(link_id, clicked_at DESC)` — primary query path for per-URL analytics

> **Note:** Browser and country breakdowns (returned by `GET /api/analytics/urls/:id`) are derived at query time from `user_agent` and `ip_address` respectively, not stored as separate columns.

---

### `verification_tokens`

Stores OTP codes (email verification) and password-reset tokens. Rows are short-lived and cleaned up after use or expiry.

| Column     | Type            | Constraints                | Notes                              |
| ---------- | --------------- | -------------------------- | ---------------------------------- |
| id         | UUID            | PK, default `gen_random_uuid()` |                                    |
| user_id    | UUID            | NOT NULL, FK → users(id)   |                                    |
| token_hash | VARCHAR(255)    | NOT NULL                   | Hashed — never store raw tokens    |
| type       | ENUM            | NOT NULL                   | `email_verification` \| `password_reset` |
| expires_at | TIMESTAMPTZ     | NOT NULL                   | Typically 10 min for OTP, 1 hr for reset |
| created_at | TIMESTAMPTZ     | NOT NULL, default `now()`  |                                    |

**Indexes:** `INDEX(user_id, type)` — lookup active token for a user

---

### `refresh_tokens`

Stores hashed refresh tokens for JWT rotation. Old tokens are deleted on rotation or logout.

| Column     | Type            | Constraints                | Notes                              |
| ---------- | --------------- | -------------------------- | ---------------------------------- |
| id         | UUID            | PK, default `gen_random_uuid()` |                                    |
| user_id    | UUID            | NOT NULL, FK → users(id)   |                                    |
| token_hash | VARCHAR(255)    | NOT NULL                   | Hashed — never store raw tokens    |
| expires_at | TIMESTAMPTZ     | NOT NULL                   | Typically 7–30 days                |
| created_at | TIMESTAMPTZ     | NOT NULL, default `now()`  |                                    |

**Indexes:** `INDEX(user_id)` — find all tokens for a user on logout (revoke all)

---

## Enums

```sql
CREATE TYPE auth_provider_enum AS ENUM ('local', 'google');
CREATE TYPE account_status_enum AS ENUM ('active', 'suspended');
CREATE TYPE link_status_enum AS ENUM ('active', 'inactive');
CREATE TYPE token_type_enum AS ENUM ('email_verification', 'password_reset');
```

---

## Redis (not in Postgres)

These are stored in Redis, not in the database:

| Key Pattern                     | Value        | TTL         | Purpose                              |
| ------------------------------- | ------------ | ----------- | ------------------------------------ |
| `cache:shortcode:<code>`        | long URL     | 24 hours    | LRU cache for redirect lookups       |
| `blacklist:token:<jti>`         | `1`          | Token's remaining TTL | Revoked access tokens (logout) |
| `ratelimit:<ip>:<endpoint>`     | count        | Window size | Rate limiting                        |

---

## Notes

- **Soft deletes** on `links` preserve analytics history. The `deleted_at` column is checked alongside `status` during redirect resolution.
- **Token hashing**: Both `verification_tokens.token_hash` and `refresh_tokens.token_hash` store hashed values (SHA-256 or similar). Raw tokens are never persisted.
- **TimescaleDB**: The `click_events` table is a hypertable. BullMQ workers batch-insert click events for throughput. Time-range queries use `time_bucket()` for aggregation.
- **Cascade rules**: Deleting a user cascades to their links, tokens, and refresh tokens. Deleting a link cascades to its click events.
