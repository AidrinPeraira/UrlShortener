# URL Shortener - Design and Implementation

## Table of Contents:

1. [Problem Statement](#problem-statement)
   - [Overview](#overview)
   - [Core Objectives](#core-objectives)
2. [Architecture](#architecture)
   - [System Architecture](#system-architecture)
     - [Working Principle](#working-principle)
     - [Back of Envelop Analysis](#back-of-envelop-analysis)
   - [Codebase Architecture](#codebase-architecture)
   - [Agent Architecture](#agent-architecture)
     - [Agent Configuration Files](#agent-configuration-files)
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
- Short code length = 7 characters (Base62)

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

###### **Short Code Length**

Short code length = 7 characters (Base62)
Possible unique codes = 62^7 = 3,521,614,606,208 (~3.5 trillion)
Required codes over 5 years = 2,640,000,000 (~2.64 billion)

> [!NOTE]
> 7 characters provides over 1,000x more than our 5-year requirement.
> This eliminates collision concerns and leaves room for growth well beyond
> the initial 5-year horizon.

###### **Storage Estimates**

**Record Size Estimates:**

Assuming a system lifetime of 5 years.

USERS table (per row):
UUID id = 16 bytes
name = 50 bytes (avg)
email = 50 bytes (avg)
password_hash = 60 bytes (bcrypt)
account_status = 10 bytes
is_verified = 1 byte
created_at = 8 bytes
updated_at = 8 bytes
Total per user = ~203 bytes

LINKS table (per row):
BIGINT id = 8 bytes
UUID user_id = 16 bytes
long_url = 80 bytes (assumed avg)
short_code = 7 bytes
status = 10 bytes
created_at = 8 bytes
expires_at = 8 bytes
Total per link = ~137 bytes

STATS table (per row):
BIGINT id = 8 bytes
BIGINT link_id = 8 bytes
clicked_at = 8 bytes
referrer = 100 bytes (avg)
user_agent = 100 bytes (avg)
ip_address = 45 bytes (IPv6 max)
Total per stat = ~269 bytes

**Total Storage over 5 years:**

Total Links = 44,000,000 * 12 * 5 = 2,640,000,000 (2.64 billion)
Links Storage = 2,640,000,000 * 137 bytes = ~361.7 GB

Total Clicks = 2,640,000,000 * 100 = 264,000,000,000 (264 billion)
Stats Storage = 264,000,000,000 * 269 bytes = ~71 TB 🚩

Users Storage = 5,500,000 * 203 bytes = ~1.1 GB (negligible)

Total Storage = 361.7 GB + 71 TB + 1.1 GB = approx 71.4 TB

> [!NOTE]
> The Stats table dominates storage. In practice, stats would be aggregated
> or moved to a time-series database rather than storing every raw click.
> With hourly aggregation, stats storage drops dramatically.

###### **Bandwidth Estimates**

Now we need an aproximate estimate for bandwidth usage. We calcualte the use for the primary endpoints that create the shortened URL and the one that redirects the shortened URL to the long URL.

**Request Size**

- Shorten (write):
  Average HTTP Request Size = 2 KB
  Average Request Payload Size = userId + long url = 16 Bytes + 80 Bytes
  Average Response Payload Size = short url + success boolean + message = (10 Byutes + 7 Bytes) + 12 Bytes + 100 Bytes
  Average HTTP Response Size = 2 KB

  Assume total to be approximatly 4KB (negleting the minor numbers. We don't have any heavy data)

- Redirect (read):
  Average HTTP Request Size = 2 KB
  Average Response Payload Size = 0 (we get meta data from request headers)
  Average Response Payload SIze = 0 (no body. only redirect)
  Average HTTP Response Size = 2 KB

  Assume total to be approximatly 4KB (negleting the minor numbers. We don't have any heavy data)

- Bandwidth
  - Write Bandwidth = 4 KB * 17 writes/sec = 68 KB/s
  - Read Bandwidth = 4 KB * 1,698 reads/sec = 6,792 KB/s = ~6.6 MB/s
  - Total Bandwidth = approx 6.7 MB/s = approx 53.6 Mbps

> [!NOTE]
> A standard server NIC (Network Interface Card) handles 1 Gbps. At ~54 Mbps we are using about 5% of
> a single network connection — network bandwidth is not a bottleneck.
> However, at 6.7 MB/s this translates to 17 TB/month of data transfer,
> which is a real cloud egress cost to budget for.

###### **Cache Estimates**

We cache the short code → long URL mapping to reduce database reads.
Cache strategy: LRU (Least Recently Used) with a 24-hour TTL.
Assume 20% of URLs account for 80% of read traffic.

Cache entry size = short code (7 bytes) + long URL (80 bytes) = 87 bytes per entry

Monthly Links = 44,000,000
Hot set (20%) = 44,000,000 * 0.20 = 8,800,000 entries

Cache Memory = 8,800,000 * 87 bytes = ~766 MB

> [!NOTE]
> Most links go cold within weeks, so caching 20% of a single month's links
> is a realistic estimate. ~766 MB fits comfortably in a single Redis instance.

##### High Level Design:

Based on the above estimations here are the things we should incorporate into the system to ensure it functions according to our requirements.

- We have 1698 + 17 = 1715 req/sec as per our estimates. Since that stack we are planning to use is NestJS, for the backend, we can safely assume theat a single instance can handle the entire load. A single NestJS server can handle 10,000 requests per second. This should be sufficient to handle any 3x to 5x spike in the usage also.

[NestJs Benchmark Data Source](https://encore.dev/articles/nestjs-vs-express#:~:text=option%20worth%20knowing-,Express%20is%20the%20most%2Dused%20Node.js%20framework%20ever%20written.%20It%27s,Performance,-Both%20frameworks%20are)

- The type of data that we have is mostly having a fixed schema. The data is inherently relational. Any SQL DB should suffice. Lets decide on Postgress. A quick comparision does lean towards using postgress. (Primary reason is the support for Time Series segementation)

- Next crucial part of the the system taht needs attention is how the stats for each click on the link is stored. This needs ~ 71 TB of space. Since we plan to store the stats for as long as the user is active (assuming it is for the 5 years we have planned) we need to use a database specificaly optimised for data spread across time intervals. aka **Time Series Database** (Prometheus is a good example. But is used primarily for observability)
  - Examples: InfluxDB, TimescaleDB, QuestDB etc
    Lets use TimescaleDB extension along with the postgress DB. This removes the need for a sperate DB provider initially.

- Read heavy operations for the service needs caching. The NestJS service can handle the request load, but running Redis for caching as an internal process will lose any data on failure or crashes. Lets set up Redis as an independnetn instance.

- CDN level caching is an option that we are going to avoid. It will render the stats module useless as our service will never get a hit. It can be done, but the complexity is not warrented at this stage.

- The backend is going to sit behind a Load balancer. Depending on the platform for hosting we can wither use the Cloud's Loadbalencer or nginx.

- Link Invalidation runs as a scheduled job (`@nestjs/schedule`) within the single NestJS instance. No race conditions since there's only one instance.

- Authentication supports both OAuth (Google/GitHub) and email-password signup. Implemented using `@nestjs/jwt` + `@nestjs/passport` — no external auth service needed. Redis handles token blacklisting for logout.

- Asyncronous updates for status updates on each redirect. An outbox pattern defeates the purpose. We shall use BullMQ coupled with existing Redis instance to handle stats updates. Internal worker process can consume the events in batches.

![System Design](docs/SystemDesign.svg)

**Flow Summary:**

1. **Auth Module:** Passport handles OAuth + email/password → JWT issued → Redis for token blacklisting
2. **Write Module:** User → LB → Auth → Shorten URL → Write to Postgres → Return short code
3. **Read Module:** User → LB → Redirect → Check Redis Cache → (miss) Query Postgres → Set Cache → 301 Redirect → Enqueue click event to BullMQ
4. **Scheduled Jobs Module:** BullMQ Worker batch-inserts stats into TimescaleDB + Cron job invalidates expired links

#### Codebase Architecture:

The entire codebase is written in **TypeScript** across both frontend and backend. Shared schemas (validation schemas, DTOs, common types) live in a `shared/` directory to ensure type safety and consistency between the client and server.

##### Project Structure

```
├── frontend/          # React SPA
├── backend/           # NestJS API
├── shared/            # Shared schemas, DTOs, and types
└── docs/              # Documentation and diagrams
```

##### Frontend

| Concern        | Choice             | Rationale                                                                 |
|----------------|--------------------|---------------------------------------------------------------------------|
| Framework      | React + Vite       | No SSR needed — all pages are behind auth with no public/SEO content. Vite provides a fast dev server with minimal config. |
| Styling        | Shadcn/ui + Tailwind | Pre-built, accessible components with Tailwind for custom styling. Consistent design with minimal effort. |
| State Management | Zustand          | Lightweight and simple. No boilerplate compared to Redux. Sufficient for auth state, UI state, and cached data. |
| HTTP Client    | Axios              | Interceptors for attaching JWT tokens and handling auth errors globally.  |
| Language       | TypeScript         | Shared types with backend ensure end-to-end type safety.                 |

##### Backend

The backend follows **Clean Architecture** with four distinct layers:

| Layer            | Responsibility                          | Examples                                      |
|------------------|-----------------------------------------|-----------------------------------------------|
| **Presentation** | HTTP interface — request/response handling | Controllers, Guards, Decorators, Pipes        |
| **Application**  | Business logic orchestration            | Use Cases, Services, DTOs                     |
| **Domain**       | Core business rules and contracts       | Entities, Value Objects, Repository Interfaces |
| **Infrastructure** | External system implementations       | TypeORM Repos, Redis, BullMQ, Passport        |

Dependencies point inward: Infrastructure → Application → Domain. The Domain layer has no external dependencies.

| Concern        | Choice             | Rationale                                                                 |
|----------------|--------------------|---------------------------------------------------------------------------|
| Framework      | NestJS             | Modular architecture, built-in DI, decorators, and guards align naturally with clean architecture layers. |
| Database       | PostgreSQL + TypeORM | Relational data with TimescaleDB extension for time-series stats.       |
| Caching        | Redis              | LRU cache for URL lookups, token blacklisting, and BullMQ backing store. |
| Queue          | BullMQ             | Async click-event processing with batch inserts into TimescaleDB.        |
| Auth           | `@nestjs/jwt`      | Email/password with stateless JWT-based auth. OAuth can be added later.  |
| Language       | TypeScript         | Shared types with frontend ensure end-to-end type safety.                |

#### Agent Architecture:

The AI coding agent used for this project is **Claude Code**. The agent configuration lives alongside the codebase so that every session starts with full project context.

##### Agent Configuration Files

```
├── CLAUDE.md                  # Global project instructions — loaded every session
├── frontend/
│   └── CLAUDE.md              # Frontend-specific conventions (React, Shadcn/ui, Zustand)
├── backend/
│   └── CLAUDE.md              # Backend-specific conventions (NestJS, Clean Architecture layers)
└── .claude/
    ├── settings.json          # Permissions and allowed commands
    └── skills/
        └── *.md               # Reusable workflows invoked with /skill-name
```

| File | Purpose | When Loaded |
|------|---------|-------------|
| Root `CLAUDE.md` | Project overview, tech stack, coding standards, build/test/run commands | Every session |
| `frontend/CLAUDE.md` | React component patterns, state management rules, styling conventions | When working on frontend files |
| `backend/CLAUDE.md` | Clean architecture layer rules, module structure, naming conventions | When working on backend files |
| `.claude/settings.json` | Pre-approved shell commands and tool permissions | Every session |
| `.claude/skills/*.md` | Step-by-step workflows for repeated tasks (e.g., scaffolding a module) | On-demand via `/skill-name` |

## Development Guidelines:
