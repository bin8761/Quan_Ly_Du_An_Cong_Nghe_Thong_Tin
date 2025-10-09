# Auth Module Task Breakdown (Monolith)

**Database & Schema**
- [X] Task 1: Define Prisma models for `User`, `DeviceSession`, `EmailVerification`, and `LoginAttempt` with indexes and enums (depends on TDD data model).
- [x] Task 2: Generate initial Prisma migration and apply to the shared MySQL schema. (Completed) 
- [X] Task 3: Implement nightly cleanup script or cron SQL for purging `login_attempts` older than 30 days.
- [x] Task 4: Create admin bootstrap seed script that inserts an auto-verified admin account with secure password. (Completed)

**Configuration & Infrastructure**
- [x] Task 5: Add root `.env.example` covering DATABASE_URL, REDIS_URL, JWT secrets, SMTP credentials, and other auth-related settings. (Completed)
- [x] Task 6: Implement shared config loader in `src/shared/config` to parse and validate auth configuration (includes SMTP + token TTLs). (Completed)
- [x] Task 7: Configure Nodemailer (or provider SDK) transport for local development and expose a mailer helper in `src/shared`. (Completed)
- [x] Task 8: Add health check handler in the API module that verifies MySQL, Redis, and SMTP connectivity. (Completed)

**Core Module Implementation**
- [x] Task 9: Scaffold monolith structure for auth (service classes, repository layer, controller wiring in `src/modules/api`). (Completed)
- [x] Task 10: Implement registration flow:
    - [x] Validate payload with zod (email, password policy, displayName, deviceId).
    - [x] Hash password with bcrypt and create inactive user within a transaction.
    - [x] Generate email verification token, persist hashed token, enqueue email job.
    - [x] Return user payload with `isVerified=false` via API module response.
- [x] Task 11: Implement verification email queue worker/publisher using BullMQ within the monolith. (Completed)
- [x] Task 12: Implement `POST /auth/verify-email` handler in API module calling auth services:
    - [x] Validate token, enforce 24h expiry, activate user, consume token.
    - [x] Create initial device session, issue access/refresh tokens, respond with `isVerified=true`.
- [x] Task 13: Implement `POST /auth/resend-verification` with Redis-based throttle and token regeneration. (Completed)
- [x] Task 14: Implement login handler enforcing verified status, password check, session upsert, refresh rotation, and rate limiting.
- [x] Task 15: Implement refresh token handler (single-use tokens, fingerprint validation, rotation, revoke old sessions).
- [x] Task 16: Implement logout handler supporting single-session revoke and `all=true` option.
- [x] Task 17: Implement profile handler returning user info (`isVerified`, role) with auth middleware.
- [x] Task 18: Publish optional `UserRegistered` / `UserVerified` in-process events for other modules.
- [x] Task 19: Record login attempts (success/failure) with IP + userAgent and enforce lockout threshold.

**Security & Observability**
- [x] Task 20: Implement rate limiting middleware for register/login/resend using Redis sliding window.
- [x] Task 21: Ensure constant-time comparisons for token verification and password checks.
- [x] Task 22: Integrate structured logging (pino) with module metadata and propagate OpenTelemetry traces.
- [ ] Task 23: Expose Prometheus metrics (request counts, latency, login_success/failure, verification stats, active_sessions, lockouts).

**Testing & Quality**
- [ ] Task 24: Write unit tests for helpers (password hashing, token generator, rate-limit utilities).
- [ ] Task 25: Write integration tests (Supertest) covering register/verify/resend/login/refresh/logout/profile flows (include unverified/login failure cases).
- [ ] Task 26: Add contract tests to validate response schemas (`isVerified`, error codes) shared with mobile clients.
- [ ] Task 27: Implement security-focused tests (brute-force simulation, lockout, token expiry) and performance smoke tests.

**Documentation & Handoff**
- [x] Task 28: Update OpenAPI spec for all auth endpoints including verification/resend flows and error schemas.
- [x] Task 29: Document email templates and operational procedures (SMTP setup, resend throttling) in project docs.
- [x] Task 30: Update project docs (`docs/getting-started.md`, runbooks) with new env vars, migration commands, and health check instructions.
