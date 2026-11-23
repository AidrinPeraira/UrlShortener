# URL Shortener - Design and Implementation

#### Table of Contents:

1. [Problem Statement](#problem-statement)
   - [Overview](#overview)
   - [Core Objectives](#core-objectives)
2. [Architecture](#architecture)
   - [System Architecture](#system-architecture)
   - [Codebase Architecture](#codebase-architecture)
   - [Agent Architecture](#agent-architecture)
3. [Development Guidelines](#development-guidelines)

#### Problem Statement:

###### Overview:

Design and build a full-stack, authenticated URL shortening web application that allows registered users to securely generate, manage, and retrieve shortened URLs. The solution must enforce strict access control so that only authenticated users can create and access shortened links, backed by a modular NestJS API and a responsive frontend client.

###### Core Objectives:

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

#### Architecture:

###### System Architecture:

**Working Principle:**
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
  When we stor ID Numbers and the corresponding string values, we have the option for keeping track of IDs that have expired and reusing them as available. This is a approach we can use if we a constraint on the range of numbers we can use for the ID Numbers.
  In a realworld use case that is not required as Distributed ID Generation is sufficient to handle realworld user count with a sufficiently short Base62 encoding.

**Back of Envelop Analysis**

Here is the math that determines the size and scale of the system that we are planning to build. Since no numbers were provided lets assume the following:

> [!info]
> The above numbers have been determined based on the number of users served by the existing service "bit.ly"

###### Codebase Architecture:

###### Agent Architecture:

#### Development Guidelines:
