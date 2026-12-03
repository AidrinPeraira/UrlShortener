# Problem Statement

## Overview

Design and build a full-stack, authenticated URL shortening web application that allows registered users to securely generate, manage, and retrieve shortened URLs. The solution must enforce strict access control so that only authenticated users can create and access shortened links, backed by a modular NestJS API and a responsive frontend client.

## Core Objectives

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
