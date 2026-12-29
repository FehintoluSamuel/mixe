# Mixe

Color-based outfit matching and skin-tone-aware preview app.

## Structure
- `frontend/web` — Next.js (TypeScript) frontend
- `backend/api` — ASP.NET Core (.NET) core API
  - `Models/` — database entities and enums
  - `DTOs/` — request/response models
  - `Controllers/` — API controllers
  - `Services/` — business logic, identity, email, storage, CV abstractions
  - `Data/` — EF Core DbContext and migrations
  - `Options/` — strongly typed configuration classes
- `backend/cv` — FastAPI Python CV service (color extraction/segmentation)
- `infra/docker-compose.yml` — local Postgres + services

## Local dev
```bash
cp .env.example .env   # fill secrets
docker compose -f infra/docker-compose.yml up --build
# web: cd frontend/web && npm install && npm run dev
```

## Auth API
- `POST /api/v1/auth/register` creates a local account and queues verification email.
- `GET /api/v1/auth/verify-email?email=&token=` hands the token to the frontend via URL fragment.
- `POST /api/v1/auth/verify-email` verifies from JSON using the fallback link token.
- `POST /api/v1/auth/verify-email-otp` verifies from JSON using the six-digit code.
- `POST /api/v1/auth/resend-verification` resends the verification code and fallback link.
- `POST /api/v1/auth/forgot-password` queues a password reset email.
- `POST /api/v1/auth/reset-password` consumes a reset token and revokes sessions.
- `POST /api/v1/auth/login` issues a JWT and an HttpOnly refresh cookie.
- `POST /api/v1/auth/refresh` rotates the refresh cookie.
- `POST /api/v1/auth/logout` revokes the session and clears the cookie.
- `GET /api/v1/auth/me` requires `Authorization: Bearer <accessToken>`.
- `GET /api/v1/auth/google/login` starts Google OIDC.
- `GET /api/v1/auth/google/callback` completes Google OIDC with a one-time `#code=...` fragment.
- `POST /api/v1/auth/google/exchange` exchanges that code for tokens.

## Required auth environment
- `JWT_KEY` — long random signing key; required outside Development and must be at least 32 characters.
- `WEB_BASE_URL` — frontend URL used in reset/verification redirects.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — Google OAuth credentials.
- `BREVO_API_KEY` — Brevo API key (`api-key` header) for `https://api.brevo.com/v3/smtp/email`.
- `BREVO_API_URL` — optional override for the Brevo endpoint (default `https://api.brevo.com/v3/smtp/email`).
- `EMAIL_FROM`, `EMAIL_FROM_NAME` — verified sender address and display name (defaults `noreply@mixe-ng.com` / `Mixe`).
- `EMAIL_ASSET_BASE_URL` — public base URL for email artwork assets (default `https://mixe-ng.com/assets/email`).
- `EMAIL_VERIFICATION_TTL_MINUTES` / `PASSWORD_RESET_TTL_MINUTES` — email link lifetimes (defaults `1440` / `120`).
- `EMAIL_OTP_SECRET` — server-side HMAC secret for verification codes; required outside Development and must be at least 32 characters.
- `EMAIL_OTP_LENGTH` / `EMAIL_OTP_TTL_MINUTES` / `EMAIL_OTP_MAX_ATTEMPTS` / `EMAIL_OTP_RESEND_COOLDOWN_SECONDS` — code settings (defaults `6` / `10` / `5` / `60`).
- `AUTH_ATTEMPT_LIMIT` / `AUTH_ATTEMPT_WINDOW_MINUTES` — per-email attempt limit (defaults `10` / `10`).
- `AUTH_RATE_LIMIT_PERMITS` / `AUTH_RATE_LIMIT_WINDOW_MINUTES` — per-IP auth limit (defaults `30` / `5`).
- `AUTH_SENSITIVE_RATE_LIMIT_PERMITS` / `AUTH_SENSITIVE_RATE_LIMIT_WINDOW_MINUTES` — per-IP limit on login/reset/forgot-password (defaults `10` / `10`).

Refresh cookies are scoped to `/api/v1/auth`, so browsers send them only to auth endpoints.

## Auth security notes
- Access tokens carry a `sid` claim; `SessionValidationMiddleware` rejects them after logout or password reset.
- Refresh rotation is transactional; reuse detection locks the session row and revokes the whole family.
- Reusing a revoked refresh token revokes every token in that login family and records an audit event.
- `POST /refresh` and `POST /logout` require `X-Requested-With: XMLHttpRequest` as a CSRF guard.
- Auth endpoints are rate-limited by client IP; login, reset and forgot-password have a stricter per-IP policy.
- A per-email attempt limiter also guards register, resend-verification, verify-email-otp, forgot-password, reset-password and login.
- Verification emails carry an HMAC-hashed six-digit code and a fallback link; resending invalidates both and respects a 60-second cooldown.
- Google codes, email verification tokens, and password reset tokens travel in URL fragments, never query strings.
- Verification/reset pages clear the fragment after posting the token; email link TTLs are configurable.
- Login/refresh responses include `rememberMe`, and auth audit events record the setting.
- Identity lockout is explicit; failed login attempts lock the account and are reset after successful verification/reset.
- Set `WEB_CORS_ORIGINS` to the frontend origin(s) allowed to send credentialed requests.

