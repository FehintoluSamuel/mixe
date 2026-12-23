# Frontend → Backend Handover (living document)

Scope: currently **frontend only** (`frontend/web`). This file records what the frontend needs from the backend and the contracts expected. Update as integration progresses.

## Stack & hosting
- Frontend: Next.js 16.5.1 (Turbopack), React 19.3.1, Tailwind CSS. `app/` router.
- Vercel project root directory: `frontend/web`. Build: `npm run build`, output `.next` (no static export; `cacheComponents` + `partialPrefetching` need a server runtime).
- Target domain: `https://mixe-ng.com` (Cloudflare DNS → Vercel).
- **Frontend env var (only one):** `NEXT_PUBLIC_API_BASE_URL=https://<api-host>` — absolute HTTPS base URL, no trailing `/api/v1`. Inlined at build time, so set before building on Vercel. Fallback in code is `http://localhost:5131` (`frontend/web/src/lib/api.ts:2-3`).

## API client contract (`frontend/web/src/lib/api.ts`)
- All calls go directly from the browser to `${API_BASE_URL}${path}` with `credentials: "include"`. **No Next.js proxy/rewrite.**
- `postJson(path, body, csrf?)` sets `Content-Type: application/json`; when `csrf = true` also sends `X-Requested-With: XMLHttpRequest`.
- `postEmpty(path, csrf?)` = POST with no body (used by refresh/logout with `csrf = true`).
- `getJson(path, accessToken?)` = GET, optional `Authorization: Bearer <token>`.
- Response handling: reads body as text, tries `JSON.parse`, else returns raw text or `null`. Client wraps every response as `{ ok: response.ok, status, data }`.
- **Expected error format:** client does not depend on a specific error envelope; it surfaces `status` and the parsed `data` directly to the UI. Please return consistent JSON error bodies with a human-readable message field.

## Authentication (frontend contract)

### Frontend routes
| Route | Purpose |
|---|---|
| `/auth` | Sign in / create account (mode via `?mode=login` or `?mode=register`; default register). Also exchanges Google callback `#code=...` when landed on directly. |
| `/auth/callback` | Compatibility route; preserves `search` + `hash` and redirects to `/auth` for Google exchange. |
| `/verify-email` | OTP verification (and legacy link-token handoff via `#email=...&token=...`). |
| `/reset-password` | Forgot-password step: collects email and requests a reset link. |
| `/change-password` | New-password step: landed on from emailed reset link (`#email=...&token=...`). |

### Shared frontend behavior
- All API calls: browser -> `${NEXT_PUBLIC_API_BASE_URL}${path}`, `credentials: "include"`, no Next.js proxy.
- JSON POSTs send `Content-Type: application/json`; CSRF-protected calls also send `X-Requested-With: XMLHttpRequest`.
- Frontend wraps responses as `{ ok, status, data }` where `data` is parsed JSON, raw text, or `null`.
- On network/CORS failure the client throws; UI shows a friendly "couldn't reach server / offline" message (no raw localhost/CORS text).
- Loading UX: pulsating Mixe logo (`LogoLoader`, always animated on all devices) for prominent/auth-flow waits; inline form actions also surface the same loader during submit.
- Frontend validates before calling the API:
  - Email: required, trimmed, max 254 chars, no `..`, exactly one `@`, local part <= 64 chars and valid chars, domain labels alphanumeric/hyphen with at least one dot/TLD (format check only; existence is backend's job).
  - Register/login password: required (non-empty on submit).
  - Reset/change new password: required in both fields, min 8 chars, confirm must match.
  - Verify OTP: 6 digits.

### Endpoint contracts (what frontend sends / expects)

| Method | Path | Frontend sends | Frontend expects / behavior |
|---|---|---|---|
| POST | `/api/v1/auth/register` | `{ displayName: string, email: string, password: string }` (emails trimmed; displayName trimmed) | `200/202` success: UI shows "Account created. Check your email..." and switches to login. Non-2xx: JSON/text error surfaced by status mapping. **No session is assumed on register.** |
| POST | `/api/v1/auth/login` | `{ email: string, password: string, rememberMe: false }` | `200` + `AuthSession` JSON. Frontend stores session in memory, calls `/me` if `user` missing, shows signed-in state. |
| GET | `/api/v1/auth/me` | `Authorization: Bearer <accessToken>` | `200` + user object. Frontend normalizes `id/Id`, `email/Email`, `displayName/name/Name`, `role/Role`. |
| POST | `/api/v1/auth/refresh` | no body, `X-Requested-With: XMLHttpRequest`, cookie credentials | `200` + `AuthSession` (not currently wired into UI flow, but client/helper exists). |
| POST | `/api/v1/auth/logout` | no body, `X-Requested-With: XMLHttpRequest`, cookie credentials | success/failure by status (helper exists). |
| POST | `/api/v1/auth/forgot-password` | `{ email: string }` | `202/200` success: UI shows "Check your email" / reset-link-sent state (enumeration-safe). |
| POST | `/api/v1/auth/reset-password` | `{ email: string, token: string, newPassword: string }` | `200` success: UI shows "Password Changed!" then link to `/auth`. `400/404` etc: show actionable error (invalid/expired token). |
| POST | `/api/v1/auth/verify-email` | `{ email: string, token: string }` | `200` success: verified state. Used by `/verify-email` when opened via link hash. |
| POST | `/api/v1/auth/verify-email-otp` | `{ email: string, code: string }` (6 digits) | `200` success: verified state with "Log in" CTA. |
| POST | `/api/v1/auth/resend-verification` | `{ email: string }` | `200/202` success: "New code sent", starts 60s client cooldown. |
| POST | `/api/v1/auth/google/exchange` | `{ code: string }` | `200` + `AuthSession`. |
| GET (browser navigation) | `/api/v1/auth/google/login` | top-level link to `${API_BASE_URL}/api/v1/auth/google/login` | Backend starts OAuth and redirects to frontend callback with `#code=...` or `#error=...`. |

`AuthSession` shape expected by frontend:
```ts
type AuthUser = { id: string; email: string; displayName: string; role: string };
type AuthSession = {
  accessToken: string;
  accessTokenExpiresAtUtc: string;
  refreshTokenExpiresAtUtc: string;
  user?: AuthUser;
};
```

### Error contract (expected)
- Frontend reads `detail`, `message`, `error`, `title`, or first `errors[]` value when present; otherwise falls back to status-based copy.
- Please return consistent JSON error bodies with a human-readable message field.
- Status handling currently mapped in UI: `400` invalid input, `401` bad credentials/session required, `403` not verified/not allowed, `404` not found/invalid link, `409` conflict (e.g. account exists), `422` validation, `429` rate limited, `5xx` server error.

## CORS, cookies & OAuth requirements (backend-side)
- `WEB_CORS_ORIGINS=https://mixe-ng.com` (policy uses `.AllowCredentials()`, `AllowAnyHeader()`, `AllowAnyMethod()`).
- `WEB_BASE_URL=https://mixe-ng.com`.
- `GOOGLE_FRONTEND_CALLBACK_URL=https://mixe-ng.com/auth/callback`.
- Google OAuth authorized redirect URI: `https://<api-host>/api/v1/auth/google/callback`.
- Refresh cookie: `HttpOnly`, `Secure` (HTTPS), `SameSite=None` for non-local, host-only (no `Domain`), path `/api/v1/auth`.
- Refresh/logout require CSRF header `X-Requested-With: XMLHttpRequest` (preflighted cross-origin); `AllowAnyHeader()`/`AllowAnyMethod()` must permit it.
- Email links built from `WEB_BASE_URL`: `/change-password#email=...&token=...` and `/verify-email#email=...&token=...` (these frontend routes exist). See "Password reset flow" below for the required change from `/reset-password#...`.

## User flow (end-to-end)

```text
[Landing /auth entry]
   |
   +--> [Create account] (/auth?mode=register)
   |      user enters: Full Name, Email, Password
   |      frontend validates email format + required fields
   |      POST /api/v1/auth/register {displayName,email,password}
   |        -> 2xx: "Account created, check your email" + switch to Log in
   |        -> 4xx/5xx/network: mapped inline error
   |
   +--> [Log in] (/auth?mode=login)
   |      user enters: Email, Password
   |      frontend validates email format
   |      POST /api/v1/auth/login {email,password,rememberMe:false}
   |        -> 200 AuthSession: store session (memory), GET /me if needed -> signed in
   |        -> 401: "Incorrect email or password"
   |        -> 403: "Email not verified yet"
   |        -> other/network: mapped inline error
   |
   +--> [Continue with Google]
   |      browser -> GET {API_BASE_URL}/api/v1/auth/google/login
   |      backend Google OAuth -> redirect to /auth/callback#code=... (or #error=...)
   |      /auth/callback preserves hash -> /auth
   |      /auth reads #code -> POST /api/v1/auth/google/exchange {code}
   |        -> 200 AuthSession: signed in
   |        -> error: mapped inline error
   |
   +--> [Forgot password?] (from login) / direct /reset-password
   |      user enters email
   |      frontend validates email format
   |      POST /api/v1/auth/forgot-password {email}
   |        -> 202/200: "Check your email" success state (no enumeration)
   |      email contains reset link:
   |        {WEB_BASE_URL}/change-password#email=...&token=...
   |
   +--> [Change password] (/change-password from email link)
   |      frontend reads #email/#token, clears hash from URL
   |      missing/invalid hash -> "Reset link is invalid" + "Request a new link"
   |      user enters New password + Confirm new password (eye toggle)
   |      frontend validates: required, min 8, match
   |      POST /api/v1/auth/reset-password {email,token,newPassword}
   |        -> 200: "Password Changed!" + Continue/Back to sign in -> /auth
   |        -> 400/404: invalid/expired token error
   |
   +--> [Verify email] (/verify-email)
          link mode: #email/#token present
            POST /api/v1/auth/verify-email {email,token} -> verified / error
          OTP mode (default/manual):
            user enters email + 6-digit code
            frontend validates email format + 6 digits
            POST /api/v1/auth/verify-email-otp {email,code}
              -> 200: verified + "Log in" CTA
            "Resend" -> POST /api/v1/auth/resend-verification {email} (60s cooldown)
```

## Password reset flow (backend coordination required)
- Frontend split is intentional: `/reset-password` = request link (email only); `/change-password` = set new password (from email link).
- **Backend action needed:** change reset link path in `AuthController.ForgotPassword` from `/reset-password#email=...&token=...` to `/change-password#email=...&token=...` (`backend/api/Controllers/AuthController.cs:287-289`). Keep hash params and `POST /api/v1/auth/reset-password` body `{ email, token, newPassword }` unchanged.
- No new `/api/v1/auth/change-password` endpoint is needed.

## Register name contract (backend coordination required)
- Current frontend UI: single **Full Name** field, sends `displayName` (matches current `RegisterRequest`).
- Product requirement: collect **First Name** and **Last Name**.
- **Backend action needed (confirm before frontend switches):** preferred contract is `POST /api/v1/auth/register { firstName, lastName, email, password }` (or equivalent). Also confirm whether `displayName` should remain accepted/derived for backward compatibility and what the max lengths/required rules are.
- Once backend confirms field names, frontend will split the form into First/Last Name and send the agreed payload (can temporarily include `displayName = firstName + " " + lastName` for compatibility if needed).

## Known gaps / coordination needed
- **Google sign-in `Error 400: redirect_uri_mismatch` (backend/config):** frontend starts Google auth by linking the browser to `${API_BASE_URL}/api/v1/auth/google/login` and exchanges the returned hash `code` via `POST /api/v1/auth/google/exchange` (`frontend/web/src/app/auth/page.tsx`). The 400 comes from Google when the OAuth client/redirect URI config does not match. Backend/ops must ensure the Google OAuth client has the exact authorized redirect URI `https://<api-host>/api/v1/auth/google/callback` (and the API env points to that client), and that `GOOGLE_FRONTEND_CALLBACK_URL=https://mixe-ng.com/auth/callback` matches the deployed frontend callback route. No frontend code change required for this error.
- **Missing `/email-verified` frontend route:** backend verification success/invalid redirects point to `{WEB_BASE_URL}/email-verified`, which does not exist in the frontend (would 404). Either the backend should redirect to an existing route (e.g. `/auth` or `/verify-email`) or the frontend will add that page.
- **Landing page is static** (fresh from Figma): 7 buttons + 17 links on desktop, 5 buttons + 13 links on mobile — none wired to routes/handlers yet. See `docs/frontend-note.md` for the full inventory. When wiring, backend endpoints/contracts will be added here.
- `/auth`, `/auth/callback`, `/verify-email`, `/reset-password`, `/change-password` are currently a temporary auth test console, not final product UI.
