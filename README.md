# URL Shortener - Design and Implementation

## Table of Contents:

1. [Problem Statement](#problem-statement)
   - [Overview](#overview)
   - [Core Objectives](#core-objectives)
2. [Architecture](#architecture)
   - [System Architecture](#system-architecture)
   - [Codebase Architecture](#codebase-architecture)
   - [Agent Architecture](#agent-architecture)
3. [Development Guidelines](#development-guidelines)

## Problem Statement:

### Overview:

Design and build a full-stack, authenticated URL shortening web application that allows registered users to securely generate, manage, and retrieve shortened URLs. The solution must enforce strict access control so that only authenticated users can create and access shortened links, backed by a modular NestJS API and a responsive frontend client.

### Core Objectives:

- **User Authentication & Security:**
  - Implement secure user registration, login, and logout endpoints.
  - Hash and store user passwords securely (e.g., using bcrypt or argon2).
  - Implement stateless, token-based authentication using JSON Web Tokens (JWT) or an equivalent mechanism.
  - Protect URL shortening and retrieval routes with authentication guards so unauthorized requests are rejected.

- **URL Shortening Service**
  - Provide authenticated API endpoints to submit long URLs and generate unique shortened URLs.
  - Provide authenticated endpoints to retrieve and resolve shortened URLs.
  - Validate incoming URLs and handle edge cases such as malformed inputs, duplicate requests, and non-existent short codes with appropriate HTTP status codes and error responses.

- **Frontend Client**
  - Build a user-facing web interface using a modern frontend framework (React, Angular, or Vue.js).
  - Support full user flows for registration, login, logout, submitting URLs for shortening, and viewing/retrieving shortened links.

## Architecture:

### System Architecture:

#### **Working Principle:**

URL Shortners work by assigning a numeric ID to whatever input string the user provides, and then encoding the number assigned to a Base62 encoding string. We store both the ID number assigned by the system and the string provided by the user in a database. We find the right url by decoding the Base62 string back into the numeric ID and looking up in the database to find the right URL.

```mermaid
sequenceDiagram
    participant U as User
    participant S as Server
    participant DB as Database

    Note over U,DB: URL Shortening (Write)
    U->>S: POST /shorten {url: "https://example.com/very/long/path"}
    S->>S: Assign numeric ID (auto-increment or distributed)
    S->>DB: Store {id: 12345, url: "https://example.com/very/long/path"}
    S->>S: Base62 encode ID (12345 → "dnh")
    S-->>U: Return short URL: yoursite.com/dnh

    Note over U,DB: URL Redirect (Read)
    U->>S: GET /dnh
    S->>S: Base62 decode "dnh" → 12345
    S->>DB: Lookup ID 12345
    DB-->>S: "https://example.com/very/long/path"
    S-->>U: 301 Redirect to original URL
```

**Some considerations to keep in mind:**

- Two approaches for handling ID Generation:
  - Auto Incrementing
    We can genreate ID in a seuential order using auto incrementing.
    This is a valid and simple approach. But it will have difficulty in scaling horizontaly. Since we will need a single source of truth for knowing "what was the last nymber".
    If we split the database indpendently then 2 DBs may have same ID Number with different URLs.
    This approach is valid for systems that don't have much traffic.
  - Random ID Generation
    In this approach the ID Number generated will be random.
    This removes the need for keeping track of what number was last and hence allow us to scale the DB horizontaly.
    Here the process is similar to hashing. But there will be a chance of collision and hence we will need a double check for assigning ID Numbers.
  - Distributed ID Generation
    This is the better approach that ensures the ID Numbers are unique and random and doesn't need a sequential tracker.

- Reusing ID Numbers
  When we store ID Numbers and the corresponding string values, we have the option for keeping track of IDs that have expired and reusing them as available. This is a approach we can use if we a constraint on the range of numbers we can use for the ID Numbers.
  In a realworld use case reusuing ID numbers is not required, as Distributed ID Generation is sufficient to handle realworld user count with a sufficiently short Base62 encoding.

#### **Back of Envelop Analysis**

Here is the math that determines the size and scale of the system that we are planning to build. Since no numbers were provided lets assume the following:

##### **Assumptions for System Requirement**

- 5.5 Million Monthly active users - [source](https://bitly.com/pages/press/bitly-introduces-ai-powered-features/#:~:text=With%20more%20than%205.7%20million%20monthly%20active%20users%2C%20more%20than%20600%2C000%20global%20paying%20customers%2C%20and%20presence%20in%20over%20190%20countries%2C%20Bitly%20reaches%20teams%20wherever%20connections%20are%20being%20created%20and%20measured%E2%80%94inside%20the%20platform%20and%20beyond.%C2%A0)
- 100 Reads for every Write
- Each Long URL is around 80 Characters long - [source](https://stackoverflow.com/questions/6168962/typical-url-lengths-for-storage-calculation-purposes-url-shortener)
- Assume each user creates on average 2 URLs per week. That is 8 URLs per month.
- Assume all URLs are stored permanently for active accounts. Can see stats.
- Assume the platform is going to run for 5 years initially

> [!info]
> The above numbers have been determined based on the number of users served by the existing service "bit.ly"

##### Calculations & Inference

###### **Traffic Estimates**

Monthly Writes = 5.5 * 10^6 * 8 = 44,000,000 writes/month
Daily Writes = 44,000,000 / 30 = 1,466,667 writes/day
Writes per Second = 1,466,667 / 86,400 = ~17 writes/second

Monthly Reads = 44,000,000 * 100 = 4,400,000,000 reads/month
Daily Reads = 4,400,000,000 / 30 = 146,666,667 reads/day
Reads per Second = 146,666,667 / 86,400 = ~1,698 reads/second

###### **Storage Estimates**

**Record Size Estimates:**

Assuming a system lifetime of 5 years.

USERS table (per row):
  UUID id            = 16 bytes
  name               = 50 bytes (avg)
  email              = 50 bytes (avg)
  password_hash      = 60 bytes (bcrypt)
  account_status     = 10 bytes
  is_verified        = 1 byte
  created_at         = 8 bytes
  updated_at         = 8 bytes
  Total per user     = ~203 bytes

LINKS table (per row):
  BIGINT id          = 8 bytes
  UUID user_id       = 16 bytes
  long_url           = 80 bytes (assumed avg)
  short_code         = 7 bytes
  status             = 10 bytes
  created_at         = 8 bytes
  expires_at         = 8 bytes
  Total per link     = ~137 bytes

STATS table (per row):
  BIGINT id          = 8 bytes
  BIGINT link_id     = 8 bytes
  clicked_at         = 8 bytes
  referrer           = 100 bytes (avg)
  user_agent         = 100 bytes (avg)
  ip_address         = 45 bytes (IPv6 max)
  Total per stat     = ~269 bytes

**Total Storage over 5 years:**

Total Links = 44,000,000 * 12 * 5 = 2,640,000,000 (2.64 billion)
Links Storage = 2,640,000,000 * 137 bytes = ~361.7 GB

Total Clicks = 2,640,000,000 * 100 = 264,000,000,000 (264 billion)
Stats Storage = 264,000,000,000 * 269 bytes = ~71 TB 🚩

Users Storage = 5,500,000 * 203 bytes = ~1.1 GB (negligible)

Total Storage = ~361.7 GB + ~71 TB + ~1.1 GB = ~71.4 TB

> [!NOTE]
> The Stats table dominates storage. In practice, stats would be aggregated
> or moved to a time-series database rather than storing every raw click.
> With hourly aggregation, stats storage drops dramatically.

###### **Bandwidth Estimates**

###### **Cache Estimates**

#### Codebase Architecture:

#### Agent Architecture:

## Development Guidelines:
