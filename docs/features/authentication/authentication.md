# Authentication Module Task Breakdown

## Database & Schema
- [x] **Task 1:** Design Prisma models (`User`, `RefreshToken`, `PasswordResetToken`) with relations, indexes, enums (depends on TDD data model).
    - [x] Map `User.role` enum (`admin`, `customer`).
    - [x] Add composite index on `refresh_tokens (user_id, token)` and `password_reset_tokens (user_id, token_hash)`.
- [x] **Task 2:** Generate migration package and apply to local MySQL via XAMPP (`npx prisma migrate dev`).
    - [x] Migration applied successfully via `npm run prisma:migrate`; see docs/migrations.md.
    - [x] Verify tables created correctly and add migration notes in `docs/migrations.md`.
- [x] **Task 3:** Update `prisma/seed.ts` to insert default admin with hashed password and role=`admin`.
    - [x] Ensure seed script idempotent and logs credentials instructions.

## Validation & Shared Utilities
- [xx] **Task 4:** Define Zod schemas for all auth payloads (register, login, refresh, logout, forgot, reset, change password).
    - [xx] Share schema types with controllers via `z.infer`.
- [x] **Task 5:** Implement JWT helper module (`src/utils/jwt.ts`).
    - [x] Access token signing (15m) + refresh token signing (7d).
    - [x] Verification helpers and error types.
    - [x] Centralise secret + expiry config via `.env` loader.

## Middleware & Rate Limiting
- [x] **Task 6:** Build `authenticate` middleware.
    - [x] Parse Bearer token, verify JWT, load user, check account lock.
    - [x] Attach `req.authContext` with user + roles.
- [x] **Task 7:** Build `authorize` middleware.
    - [x] Support role array argument.
    - [x] Return 403 with structured error when role mismatch.
- [x] **Task 8:** Configure `express-rate-limit` wrappers for login/forgot/change password routes.
    - [x] Store counters in Redis (BullMQ Redis instance) using custom store.

## API Endpoints (Express Controllers)
- [x] **Task 9:** `/api/auth/register`
    - [x] Validate payload via Zod, hash password with bcrypt (salt rounds from config).
    - [x] Create customer user (role=`customer`), zero `failed_attempts`, `locked_until=NULL`. 
    - [x] Enqueue welcome / verification email job (optional toggle).
    - [x] Return 201 payload (user summary, tokens if required?).
- [x] **Task 10:** `/api/auth/login`
    - [x] Fetch user, verify password, increment `failed_attempts` on failure.
    - [x] Enforce lockout threshold; respond 423 when locked.
    - [x] On success reset counters, create refresh token record, issue tokens, log event.
- [x] **Task 11:** `/api/auth/refresh`
    - [x] Validate refresh token exists, not revoked/expired.
    - [x] Rotate token if strategy requires; persist new token, delete old.
    - [x] Return new access token (and refresh token when rotated).
- [x] **Task 12:** `/api/auth/logout`
    - [x] Accept token identifier or `all=true`; revoke matching refresh tokens.
    - [x] Log logout event with user agent.
- [x] **Task 13:** `/api/auth/forgot-password`
    - [x] Generate secure reset token, store hash + expiry (30m), enqueue email job.
    - [x] Rate-limit repeated requests per user/email.
- [x] **Task 14:** `/api/auth/reset-password`
    - [x] Validate token hash against DB, ensure not expired/consumed.
    - [x] Update password hash, mark token consumed, revoke refresh tokens, clear lockouts.
- [x] **Task 15:** `PATCH /api/auth/change-password`
    - [x] Require auth, confirm current password, enforce strength policy, update hash.
    - [x] Rotate refresh tokens and log action.

## Services, Repositories & Queues
- [x] **Task 16:** Implement `AuthService` orchestrating register/login/logout/refresh/change flows.
    - [x] Inject repositories, JWT util, queue producer.
- [x] **Task 17:** Implement `UserRepository`, `RefreshTokenRepository`, `PasswordResetRepository` with Prisma.
    - [x] Include helpers for revoking tokens by user.
- [x] **Task 18:** Implement lockout service utilities (increment, reset, compute `locked_until`).
- [x] **Task 19:** Configure BullMQ queue (`emailQueue`).
    - [x] Create producer helper to enqueue reset/welcome emails with metadata.
- [x] **Task 20:** Create BullMQ worker process (`src/workers/email.worker.ts`).
    - [x] Connect to Redis, consume jobs, send emails via nodemailer, apply retry/backoff, log outcomes.
- [x] **Task 21:** Integrate Winston logging across service layer (register/login/logout/refresh/forgot/reset/change events with userId/IP).

## Security & Observability
- [x] **Task 22:** Ensure crypto-safe operations.
    - [x] Use constant-time comparison for token hashes.
    - [x] Secure random generation (`crypto.randomBytes`).
- [x] **Task 23:** Add audit trail entries (optional table or structured logs) for password changes and lockouts.
- [ ] **Task 24:** Instrument metrics (if Prometheus enabled) for login_success/login_failure, active_refresh_tokens, email_queue_depth.

## Testing & Quality
- [ ] **Task 25:** Unit tests (Jest/Vitest).
    - [ ] JWT helper tests.
    - [ ] Lockout utility tests.
    - [ ] Password reset token validator tests.
    - [ ] Email queue producer tests (using Redis mock/local).
- [ ] **Task 26:** Integration tests (Supertest).
    - [ ] Register -> login -> refresh -> logout path.
    - [ ] Forgot -> reset flow; verify token invalid after use.
    - [ ] Change password (success + wrong current password + weak password).
    - [ ] Lockout scenario (5 failures -> locked -> cool-off).
- [ ] **Task 27:** End-to-end smoke tests (optional) using seeded data + worker running.

## Documentation & Environment
- [x] **Task 28:** Update `.env.example` and configuration docs with JWT secrets, Redis URL, SMTP settings, rate limit values.
- [x] **Task 29:** Extend README (or `docs/auth.md`) with:
    - [x] Setup instructions for MySQL via XAMPP.
    - [x] Redis + BullMQ worker start commands.
    - [x] Auth API usage examples (curl/Postman) and expected responses.
- [x] **Task 30:** Provide operational runbook notes: how to unlock accounts, rotate secrets, monitor email queue.


