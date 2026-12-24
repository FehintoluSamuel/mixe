# Backend → Frontend Notes (contract updates)

Living note of what changed on `backend/api` that the frontend (`frontend/web`) needs to pick up. Canonical endpoint contracts remain in `docs/frontend-to-backend-handover.md` (mirrored at `backend/frontend-handover.md`).

## 1. Register name contract — confirmed
- `POST /api/v1/auth/register` now accepts **either**:
  - preferred: `{ firstName, lastName, email, password }`, or
  - legacy: `{ displayName, email, password }`.
- When first/last are provided, backend derives and stores `displayName = "First Last"`.
- Max lengths: `firstName`/`lastName` 100, `displayName` 200. At least one of first/last or `displayName` must be non-empty, else `400` validation.
- Frontend can split the single "Full Name" field into First/Last Name without breaking existing clients.
- **Bio data is not parsed from a name.** First/last name, skin tone, undertone, season, etc. must be collected as structured fields (or from the CV engine later), never inferred from a full-name string.

## 2. Password reset link path
- Emailed reset link now points to `{WEB_BASE_URL}/change-password#email=...&token=...` (was `/reset-password#...`).
- `POST /api/v1/auth/reset-password` body `{ email, token, newPassword }` unchanged. No new `/api/v1/auth/change-password` endpoint.

## 3. Email verification link redirect
- `GET /api/v1/auth/verify-email?email=&token=` (opened from the email link) now redirects to existing `/verify-email`:
  - success: `/verify-email?status=verified&email=...`
  - failure: `/verify-email?status=invalid`
- The `/email-verified` route is no longer needed.
- Frontend `/verify-email` should handle this `?status=` query in addition to the existing OTP (`POST /verify-email-otp`) and `#email=&token=` (`POST /verify-email`) modes.

## 4. Profile image (`avatarUrl`)
- Google sign-in now requests `profile`/`email` scopes and reads Google's `picture` claim.
- `AuthUser` (returned by `login` and `google/exchange`) and `GET /api/v1/auth/me` now include `avatarUrl?: string | null` — a Google-hosted HTTPS URL on Google sign-in, `null` for local accounts.
- `/me` returns `{ id, email, displayName, avatarUrl, role }`.
- No upload/management endpoint yet; the avatar is stored as the Google URL, not copied to R2.

## 5. Enumeration-safe auth responses
- `POST /api/v1/auth/forgot-password` and `POST /api/v1/auth/resend-verification` **always** return `202` with a generic message, whether or not the email is registered/confirmed. No email is sent for unknown addresses — this is intentional to prevent account enumeration.
- Keep the generic "Check your email" UI; do not display "account not found" or otherwise imply whether an address is registered. (Testing forgot-password with an unregistered email and seeing "reset link sent" is expected.)

## 6. Rate limiting (`429`)
- Backend enforces IP-based fixed-window limits (`auth`: 30/5min; `auth-sensitive`: 10/10min on login/forgot-password/reset-password) plus a per-email limit (10/10min) on auth endpoints.
- On `429`, show a friendly "too many attempts, try again later" message (frontend already maps `429`).

## 7. Error bodies
- Backend returns JSON error bodies with a human-readable `message` field (validation errors use `ValidationProblemDetails` with `title`/`errors`). Frontend already reads `detail`/`message`/`error`/`title`/`errors[]`; keep that fallback.

## 8. Google `redirect_uri_mismatch` — backend/ops config, no frontend change
- Frontend links to `${API_BASE_URL}/api/v1/auth/google/login` and exchanges `#code` via `POST /api/v1/auth/google/exchange`.
- Backend/ops must register the exact authorized redirect URI `https://<api-host>/api/v1/auth/google/callback` in the Google OAuth client and set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_PATH`, and `GOOGLE_FRONTEND_CALLBACK_URL=https://mixe-ng.com/auth/callback`. A 400 from Google is a config mismatch, not a frontend bug.
