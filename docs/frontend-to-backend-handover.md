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

## Auth endpoints currently called by the frontend
| Method | Path | Body / notes |
|---|---|---|
| POST | `/api/v1/auth/login` | `{ email, password, rememberMe }` → `AuthSession` |
| POST | `/api/v1/auth/register` | `{ displayName, email, password }` → `AuthSession` |
| GET | `/api/v1/auth/me` | `Authorization: Bearer <accessToken>` |
| POST | `/api/v1/auth/refresh` | no body, CSRF header → `AuthSession` (refresh cookie) |
| POST | `/api/v1/auth/logout` | no body, CSRF header |
| POST | `/api/v1/auth/resend-verification` | `{ email }` |
| POST | `/api/v1/auth/forgot-password` | `{ email }` |
| POST | `/api/v1/auth/reset-password` | `{ email, token, newPassword }` |
| POST | `/api/v1/auth/verify-email` | `{ email, token }` |
| POST | `/api/v1/auth/verify-email-otp` | `{ email, code }` |
| POST | `/api/v1/auth/google/exchange` | `{ code }` → `AuthSession` |
| GET (top-level link) | `/api/v1/auth/google/login` | full URL `${API_BASE_URL}/api/v1/auth/google/login` |

`AuthSession` shape expected by `frontend/web/src/app/auth/page.tsx`:
```ts
type AuthUser = { id: string; email: string; displayName: string; role: string };
type AuthSession = {
  accessToken: string;
  accessTokenExpiresAtUtc: string;
  refreshTokenExpiresAtUtc: string;
  user?: AuthUser;
};
```
`/me` is normalized loosely (accepts `id`/`Id`, `email`/`Email`, `displayName`/`name`/`Name`, `role`/`Role`).

## CORS, cookies & OAuth requirements (backend-side)
- `WEB_CORS_ORIGINS=https://mixe-ng.com` (policy uses `.AllowCredentials()`, `AllowAnyHeader()`, `AllowAnyMethod()`).
- `WEB_BASE_URL=https://mixe-ng.com`.
- `GOOGLE_FRONTEND_CALLBACK_URL=https://mixe-ng.com/auth/callback`.
- Google OAuth authorized redirect URI: `https://<api-host>/api/v1/auth/google/callback`.
- Refresh cookie: `HttpOnly`, `Secure` (HTTPS), `SameSite=None` for non-local, host-only (no `Domain`), path `/api/v1/auth`.
- Refresh/logout require CSRF header `X-Requested-With: XMLHttpRequest` (preflighted cross-origin); `AllowAnyHeader()`/`AllowAnyMethod()` must permit it.
- Email links built from `WEB_BASE_URL`: `/change-password#email=...&token=...` and `/verify-email#email=...&token=...` (these frontend routes exist). See "Password reset flow" below for the required change from `/reset-password#...`.

## Password reset flow (frontend design — backend coordination required)
The intended end-to-end flow is two separate frontend pages:
1. **Forgot password → `/reset-password`** (email only): user enters their email and submits `POST /api/v1/auth/forgot-password` with `{ email }`. Backend always returns 202 to avoid account enumeration; frontend shows a "Check your email" success state.
2. **Reset link in email → `/change-password`** (new + confirm password): the emailed link lands on `/change-password#email=...&token=...`. The frontend reads `email` and `token` from the URL hash, clears the hash via `history.replaceState`, and submits `POST /api/v1/auth/reset-password` with `{ email, token, newPassword }`. On success it shows a "Password Changed!" state and links to `/auth`; on failure it surfaces the backend error (e.g. invalid/expired token).

**Backend action needed:** `AuthController.ForgotPassword` currently builds the reset URL as `{WEB_BASE_URL}/reset-password#email=...&token=...` (`backend/api/Controllers/AuthController.cs:287-289`). Change the path to `/change-password#email=...&token=...` so the emailed link lands on the change-password page. Keep the `#email=...&token=...` hash format and keep the `POST /api/v1/auth/reset-password` contract `{ email, token, newPassword }` unchanged. No new `/api/v1/auth/change-password` endpoint is needed or called by the frontend.

Client-side validation on `/change-password`: both fields required, `newPassword` at least 8 characters, `newPassword === confirmNewPassword`. Missing `email`/`token` in the hash renders an "Reset link is invalid" state with a "Request a new link" action back to `/reset-password`.

## Known gaps / coordination needed
- **Google sign-in `Error 400: redirect_uri_mismatch` (backend/config):** frontend starts Google auth by linking the browser to `${API_BASE_URL}/api/v1/auth/google/login` and exchanges the returned hash `code` via `POST /api/v1/auth/google/exchange` (`frontend/web/src/app/auth/page.tsx`). The 400 comes from Google when the OAuth client/redirect URI config does not match. Backend/ops must ensure the Google OAuth client has the exact authorized redirect URI `https://<api-host>/api/v1/auth/google/callback` (and the API env points to that client), and that `GOOGLE_FRONTEND_CALLBACK_URL=https://mixe-ng.com/auth/callback` matches the deployed frontend callback route. No frontend code change required for this error.
- **Missing `/email-verified` frontend route:** backend verification success/invalid redirects point to `{WEB_BASE_URL}/email-verified`, which does not exist in the frontend (would 404). Either the backend should redirect to an existing route (e.g. `/auth` or `/verify-email`) or the frontend will add that page.
- **Landing page is static** (fresh from Figma): 7 buttons + 17 links on desktop, 5 buttons + 13 links on mobile — none wired to routes/handlers yet. See `docs/frontend-note.md` for the full inventory. When wiring, backend endpoints/contracts will be added here.
- `/auth`, `/auth/callback`, `/verify-email`, `/reset-password`, `/change-password` are currently a temporary auth test console, not final product UI.
