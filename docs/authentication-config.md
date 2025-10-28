# Authentication Configuration Reference

This document lists the environment variables and default rate limits required for the authentication module.

## Environment Variables

| Category | Variable | Description | Example |
| --- | --- | --- | --- |
| Server | `PORT` | HTTP port for the Express API. | `3000` |
| Server | `LOG_LEVEL` | Winston log level (`error`, `warn`, `info`, `debug`). | `info` |
| Database | `DATABASE_URL` | MySQL connection string used by Prisma. | `mysql://root:password@localhost:3306/beveragehub` |
| Redis | `REDIS_URL` | Redis connection for BullMQ workers and rate-limit store. | `redis://127.0.0.1:6379` |
| JWT | `JWT_ACCESS_SECRET` | Secret for signing access tokens. | `change-me-access` |
| JWT | `JWT_REFRESH_SECRET` | Secret for signing refresh tokens. | `change-me-refresh` |
| JWT | `JWT_ISSUER` | Issuer claim embedded in JWTs. | `BeverageHub` |
| JWT | `JWT_AUDIENCE` | Audience claim for issued JWTs. | `beveragehub-app` |
| JWT | `JWT_ACCESS_EXPIRES_IN` | Access token TTL (ms, s, m, h, d). | `15m` |
| JWT | `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL (ms, s, m, h, d). | `7d` |
| Auth | `BCRYPT_SALT_ROUNDS` | Cost factor for hashing passwords. | `12` |
| Auth | `AUTH_REGISTER_AUTO_LOGIN` | Auto-login new users after register. | `false` |
| Auth | `AUTH_SEND_WELCOME_EMAIL` | Enable welcome email job. | `false` |
| Auth | `AUTH_REQUIRE_EMAIL_VERIFICATION` | Require email verification before login. | `false` |
| Auth | `AUTH_LOCKOUT_MAX_ATTEMPTS` | Failed login attempts before lockout. | `5` |
| Auth | `AUTH_LOCKOUT_DURATION` | Lockout duration (ms/s/m/h). | `15m` |
| Auth | `AUTH_RESET_TOKEN_TTL` | Password reset token lifetime. | `30m` |
| Mail | `SMTP_HOST` | SMTP hostname. | `smtp.gmail.com` |
| Mail | `SMTP_PORT` | SMTP port. | `587` |
| Mail | `SMTP_SECURE` | Use TLS (`true`) or STARTTLS (`false`). | `false` |
| Mail | `SMTP_USER` | SMTP username. | `your-account@example.com` |
| Mail | `SMTP_PASSWORD` | SMTP password or app password. | `your-app-password` |
| Mail | `SMTP_PASS` | Optional legacy alias for `SMTP_PASSWORD`. | `your-app-password` |
| Mail | `SMTP_FROM` | Default From header for emails. | `"BeverageHub <your-account@example.com>"` |
| Mail | `SMTP_FROM_NAME` | Optional display name if `SMTP_FROM` omitted. | `BeverageHub` |
| Mail | `SMTP_FROM_ADDRESS` | Optional email address if `SMTP_FROM` omitted. | `your-account@example.com` |
| Application | `APP_URL` | Base URL used in password reset links. | `http://localhost:3000` |

> Copy `.env.example` to `.env` and customise each field before running migrations or starting the server.

## Rate Limits

Rate limiting uses Redis-backed sliding windows. Values can be changed in `src/middleware/rateLimit.ts` if needed.

| Flow | Limit | Window | Keying Strategy |
| --- | --- | --- | --- |
| Login (`POST /api/auth/login`) | 5 attempts | 15 minutes | Lower-cased email (fallback to IP) |
| Forgot password (`POST /api/auth/forgot-password`) | 3 attempts | 15 minutes | Lower-cased email (fallback to IP) |
| Change password (`PATCH /api/auth/change-password`) | 5 attempts | 10 minutes | Authenticated user ID (fallback to IP) |

Lockout behaviour is controlled separately by `AUTH_LOCKOUT_MAX_ATTEMPTS` and `AUTH_LOCKOUT_DURATION` in the Auth configuration above.
