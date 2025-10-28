# Technical Design Document: Authentication Module

## 1. Overview
BeverageHub needs a secure authentication subsystem to support both administrative users and customers within the monolithic Express application. The module must provide account creation, JWT-based login, refresh token lifecycle management, protected route access, password reset flows, and background email delivery using BullMQ/Redis, while integrating with Prisma/MySQL for persistence.

## 2. Requirements
### 2.1 Functional Requirements
- Allow new customers to register with email, password, phone, and optional delivery address data.
- Prevent duplicate registrations by validating unique email addresses.
- Support user login with email + password, returning an access token (15 minutes) and refresh token (7 days).
- Persist refresh tokens per user to enable revocation and device tracking.
- Provide middleware to guard Express routes and enforce role-based access (`admin`, `customer`).
- Offer an endpoint for refreshing access tokens using a valid refresh token.
- Seed a default admin account via `prisma/seed.ts` with secure password hashing.
- Enable password reset by issuing a reset token, enqueueing an email notification, and updating the password when the token is confirmed.
- Allow authenticated users to change their password by submitting the current password, validating strength rules for the new password, and rotating active refresh tokens.
- Invalidate refresh tokens when a user logs out, resets the password, or changes the password.

### 2.2 Non-Functional Requirements
- Lock an account after 5 consecutive failed login attempts within 15 minutes; unlock automatically after a cool-off period or via admin intervention.
- Log all authentication events (registration, login, logout, refresh, password reset, password change) with Winston for auditing.
- Encrypt sensitive data at rest where necessary (e.g., reset tokens if stored, refresh tokens if not hashed) and ensure `.env` secrets are guarded.
- Ensure BullMQ workers retry failed email jobs with exponential backoff and persist job outcome logs.
- Minimise login latency to <200 ms on average by offloading email sending to background workers.

## 3. Technical Design
### 3.1 Data Model / Schema Changes
- `User` table: fields include `id`, `email` (unique), `password_hash`, `full_name`, `phone`, `role` (`enum`), `failed_attempts`, `locked_until`, `created_at`, `updated_at`.
- `RefreshToken` table: `id`, `user_id`, `token`, `expires_at`, `issued_at`, `revoked_at`, `user_agent`, `ip_address`.
- `PasswordResetToken` table: `id`, `user_id`, `token_hash`, `expires_at`, `consumed_at`, `created_at`.
- BullMQ configuration stored in code; Redis connection string set via environment variables.
- Prisma schema updates for these models, associated migrations, and relation definitions (User hasMany RefreshToken & PasswordResetToken).

### 3.2 API / Service Changes
- `POST /api/auth/register`: Accepts customer registration payload, validates via Zod, hashes password with bcrypt, creates user, optionally enqueues welcome email.
- `POST /api/auth/login`: Validates credentials, checks lock status, increments failed attempts on failure, resets counter on success, issues JWT access + refresh tokens, stores refresh token record, returns tokens.
- `POST /api/auth/refresh`: Accepts refresh token, verifies existence and expiry, issues new access token (and optionally rotates refresh token).
- `POST /api/auth/logout`: Revokes provided refresh token and optionally all tokens for the user; logs event.
- `POST /api/auth/forgot-password`: Generates reset token, stores hash, enqueues email job via BullMQ.
- `POST /api/auth/reset-password`: Validates token, ensures not expired/consumed, updates password hash, invalidates existing refresh tokens, logs event.
- `PATCH /api/auth/change-password`: Requires authenticated user, verifies current password, enforces password policy on the new password, updates hash, revokes existing refresh tokens, logs event.
- Middleware `authenticate` verifies Bearer token, attaches user context; `authorize(role[])` ensures correct role.

### 3.3 UI / Client Changes
- Login/register pages in EJS (or API consumption by frontend). Forms must display validation errors.
- Dashboard surfaces for admin to manage locked accounts and force password reset tokens.
- Password reset form rendered from tokenised link (GET page with token parameter) to submit new password.

### 3.4 Logic Flow
```mermaid
sequenceDiagram
  participant Client
  participant API
  participant Prisma
  participant Redis
  participant EmailWorker

  Client->>API: POST /auth/login (email, password)
  API->>Prisma: find user by email
  Prisma-->>API: user record
  API->>API: verify bcrypt hash & lock status
  API->>Prisma: create refresh token record
  API-->>Client: access & refresh JWT
  Client->>API: POST /auth/forgot-password
  API->>Prisma: create password reset token (hash)
  API->>Redis: enqueue email job
  Redis->>EmailWorker: process job
  EmailWorker->>SMTP: send reset email
```

### 3.5 Dependencies
- npm packages: `jsonwebtoken`, `bcrypt`, `zod`, `bullmq`, `ioredis`, `nodemailer`, `winston`, `express-rate-limit` (for login brute-force protection).
- Environment variables: JWT secrets, token expirations, Redis URL, SMTP credentials.
- Service modules: `src/services/auth.service.ts`, `src/repositories/user.repository.ts`, `src/utils/jwt.ts`, `src/queues/email.queue.ts`.

### 3.6 Security Considerations
- Store only hashed refresh tokens or use signed tokens with reference IDs; ensure `token` column is either hashed or strongly random.
- Use HTTPS in production; secure cookies if storing tokens client-side (if using cookies instead of Authorization header).
- Implement rate limiting on login and password reset endpoints.
- Ensure password reset tokens expire (e.g., 30 minutes) and are single-use.
- Require current password verification before accepting a password change and rate-limit repeated change attempts.
- Clear lockouts when password resets succeed to avoid locking users indefinitely.

### 3.7 Performance Considerations
- JWT verification should be lightweight; use caching for public keys if migrating to asymmetric signing later.
- Offload email sending to BullMQ worker to avoid blocking HTTP response.
- Monitor Redis queue size; configure worker concurrency based on available resources.
- Consider indexing `refresh_tokens.user_id` and `password_reset_tokens.user_id` for quick lookups.

## 4. Testing Plan
- Unit tests for registration validation, hashing, duplicate detection.
- Unit tests for login service: successful login, invalid credentials, locked account logic, failed attempts increment/reset.
- Integration tests for `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password` routes with Supertest.
- Integration tests for `/auth/change-password` covering valid updates, incorrect current password, and policy violations.
- Unit tests for middleware ensuring roles are enforced.
- Tests for BullMQ queue integration (mock Redis) ensuring jobs are enqueued and worker processes payloads.
- End-to-end scenario test: register user ? login ? refresh token ? logout ? attempt refresh should fail.

## 5. Open Questions
- Do we need multi-factor authentication (MFA) for admin accounts now or later?
- Should refresh tokens be rotated on each use (rolling tokens) or remain static until expiry?
- What is the exact cool-off period after account lock (e.g., 15 minutes vs. manual unlock only)?
- Should we notify users via email when their account is locked or password is changed?
- Will there be social login integration requirements in future phases?

## 6. Alternatives Considered
- **Session-based auth with express-session**: rejected to keep the API stateless and ready for scaling across instances.
- **No refresh tokens (access token only)**: rejected due to security/usability trade-offs; refresh tokens allow short-lived access tokens.
- **Direct email sending in request thread**: rejected to avoid latency spikes and to support retries via BullMQ.
- **Storing reset tokens in plain text**: rejected for security; storing hashed tokens mitigates leakage risk.
