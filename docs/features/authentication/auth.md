# Authentication Setup Guide

This guide explains how to prepare the BeverageHub authentication stack locally, start background workers, and exercise the Auth API.

## 1. MySQL Setup with XAMPP

1. Install the latest XAMPP package from [https://www.apachefriends.org](https://www.apachefriends.org) and launch the **XAMPP Control Panel**.
2. Start the **MySQL** service (optionally Apache if you need phpMyAdmin).
3. Open **phpMyAdmin** (`http://localhost/phpmyadmin`) or MySQL CLI and create the BeverageHub database:
   ```sql
   CREATE DATABASE beveragehub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
4. Copy `.env.example` to `.env` and update `DATABASE_URL` with your MySQL credentials, for example:
   ```env
   DATABASE_URL="mysql://root:password@localhost:3306/beveragehub"
   ```
5. Install dependencies and run Prisma migrations/seed:
   ```bash
   npm install
   npm run prisma:migrate
   npm run prisma:seed
   ```
   > Ensure `mysql/bin` is in your PATH or run the commands from the XAMPP shell so Prisma can reach the server.

## 2. Redis & BullMQ Worker

1. Install Redis locally (on Windows you can use `choco install redis-64` or Docker).
2. Start Redis in a dedicated terminal:
   ```bash
   npm run redis
   ```
   This script runs `redis-server` using the default configuration. Adjust the command if your Redis binary lives elsewhere.
3. Start the email worker in another terminal so queued emails are processed:
   ```bash
   npm run worker:email
   ```
4. Launch the Express API:
   ```bash
   npm run dev
   ```
5. Optional: confirm the worker is connected. You should see logs similar to:
   ```
   2025-09-27T04:57:54.810Z info: startup.ready {"module":"email-worker"}
   ```

## 3. Auth API Examples

All endpoints are prefixed with `http://localhost:3000/api/auth`. Replace sample values with your own data.

### 3.1 Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "MySecurePass123!",
    "fullName": "Demo User",
    "phone": "+84331234567"
  }'
```
**201 Response**
```json
{
  "user": {
    "id": "792e79cd-f0b8-4d88-8fdb-f6ef45d6aa2f",
    "email": "user@example.com",
    "fullName": "Demo User",
    "role": "customer",
    "createdAt": "2025-09-27T04:30:00.000Z",
    "updatedAt": "2025-09-27T04:30:00.000Z"
  },
  "tokens": {
    "accessToken": "<jwt-access-token>",
    "refreshToken": "<jwt-refresh-token>",
    "expiresAt": "2025-09-27T04:45:00.000Z"
  },
  "queuedWelcomeEmail": false,
  "requiresEmailVerification": false
}
```

### 3.2 Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "MySecurePass123!"
  }'
```
**200 Response** - identical structure to register, minus the extra flags.

Typical error codes:
- `401` invalid credentials.
- `423` account locked (`lockedUntil` included).
- `422` validation errors (returns `errors` array).

### 3.3 Refresh Access Token
```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<jwt-refresh-token>"
  }'
```
**200 Response** returns the user object and rotated tokens. `401` if token expired/invalid.

### 3.4 Logout
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt-access-token>" \
  -d '{ "all": true }'
```
**200 Response**
```json
{ "revoked": 2 }
```
`all` is optional; omit to revoke only the current refresh token.

### 3.5 Forgot Password
```bash
curl -X POST http://localhost:3000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{ "email": "user@example.com" }'
```
Always returns **200** with message: `"If an account exists, a reset email has been sent."` A reset email job is queued with a single-use token expiring after `AUTH_RESET_TOKEN_TTL`.

### 3.6 Reset Password
```bash
curl -X POST http://localhost:3000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "<token-from-email>",
    "password": "NewPass#2025"
  }'
```
**200 Response** `{ "message": "Password reset successfully." }`

### 3.7 Change Password (Authenticated)
```bash
curl -X PATCH http://localhost:3000/api/auth/change-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt-access-token>" \
  -d '{
    "currentPassword": "MySecurePass123!",
    "newPassword": "NewPass#2025"
  }'
```
**200 Response** returns the user object and fresh tokens (same shape as login response).

### 3.8 Common Headers & Notes
- Include `Authorization: Bearer <accessToken>` for protected routes (`logout`, `change-password`).
- Tokens expire according to `.env` configuration; call `/api/auth/refresh` to obtain new tokens.
- Rate limits described in `docs/authentication-config.md` apply; excessive attempts yield `429` responses.

---

With these steps the auth module can be exercised end-to-end: database setup, queue worker, and API flows. Troubleshoot issues by checking terminal logs and verifying Redis/MySQL services are running.


