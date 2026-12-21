# Authentication Security Test Results

- Date: 2026-12-18
- Target: local API `http://localhost:5131` (ASP.NET Core + Neon Postgres)
- Method: scripted HTTP scenarios (`run_auth_tests.py`) + DB assertions + code review
- Artifacts: `testing/authentication/artifacts/` (tokens/codes/cookies/passwords redacted)
- Test data: generated `@example.com` accounts; cleaned by the harness after the run
- CI: `.github/workflows/auth-tests.yml` runs the same suite against an isolated Postgres service

## Verdict

**Pass.** 39/39 scenarios pass on the latest API build, including the new email OTP flow (6-digit code + fallback link, 60s resend cooldown, OTP invalidation on resend/success, password reset still link-only).

## 39 Scenarios

| # | Scenario | Expected | Actual | Result |
|---|---|---|---|---|
| 1 | Register valid user | 202 + user id | 202 + id returned | PASS |
| 2 | Duplicate registration | 400 validation error | 400 `DuplicateUserName` | PASS |
| 3 | Login before email verification | 403 | 403 | PASS |
| 4 | Wrong password login | 401 | 401 | PASS |
| 5 | Non-existent user login | 401 (no user-enumeration detail) | 401 (same class as wrong password) | PASS |
| 6 | Verify with wrong token | 400 invalid/expired | 400 | PASS |
| 7 | Verify with correct token | 200 verified | 200 | PASS |
| 8 | Reuse verification token | 400 invalid/expired | 400 | PASS |
| 9 | Login after verification | 200 + access token + refresh cookie + `rememberMe=false` | 200; token, cookie, and `rememberMe` present | PASS |
| 10 | `/me` with valid access token | 200 profile | 200 profile returned | PASS |
| 11 | `/me` with tampered access token | 401 | 401 `WWW-Authenticate` invalid_token | PASS |
| 12 | Refresh without CSRF header | 403 | 403 | PASS |
| 13 | Refresh with wrong CSRF header | 403 | 403 | PASS |
| 14 | Refresh with valid CSRF header | 200 + rotated access token + rotated cookie | 200; new access token; refresh cookie rotated | PASS |
| 15 | Reuse old/rotated refresh cookie | 401 and family revoked | 401 | PASS |
| 16 | Use current refresh cookie after old-cookie reuse (family revocation) | 401 | 401 | PASS |
| 17 | Logout without CSRF header | 403 | 403 | PASS |
| 18 | Logout with valid CSRF header | 200 + cookie cleared | 200; auth cookie cleared | PASS |
| 19 | Use old access token after logout | 401 (revoked session) | 401 (session invalidated by `sid` check) | PASS |
| 20 | Google exchange with invalid one-time code | 400 invalid/expired | 400 `Invalid or expired Google exchange code.` | PASS |
| 21 | Login with `rememberMe=true` | 200 + `rememberMe=true` | 200; `rememberMe=true` returned | PASS |
| 22 | Auth audit records `rememberMe` and family revocation | login/refresh/logout/reuse audit metadata | all four audit actions present with `familyId`/`rememberMe` | PASS |
| 23 | Verification email states configured TTL | `expires in 1440 minutes` | found in queued email body | PASS |
| 24 | Register OTP user | 202 | 202 | PASS |
| 25 | Verification email contains OTP and fallback link | 6-digit code + token link | code + link found | PASS |
| 26 | Verify wrong OTP | 400 | 400 | PASS |
| 27 | Verify correct OTP | 200 | 200 | PASS |
| 28 | Reuse OTP | 400 | 400 | PASS |
| 29 | Fallback link after OTP verification | 400 | 400 (OTP verification invalidated link) | PASS |
| 30 | Register resend user | 202 | 202 | PASS |
| 31 | Resend invalidates old OTP and fallback link | 202 + old rejected + new issued | old code/link 400, new code/link issued | PASS |
| 32 | Resend cooldown suppresses a second email | 202 + no new outbox row | 202, outbox count unchanged | PASS |
| 33 | Expired OTP | 400 | 400 | PASS |
| 34 | Fresh OTP after expiry | 200 | 200 | PASS |
| 35 | Reuse fresh OTP | 400 | 400 | PASS |
| 36 | Fallback link after fresh OTP verification | 400 | 400 | PASS |
| 37 | OTP audit records failure and success | `auth.email_otp_failed` + `auth.email_otp_verified` | both present | PASS |
| 38 | Password reset stays link-based | 202 + reset link + no OTP | link found, no OTP in body | PASS |
| 39 | Password reset still works | 200 | 200 | PASS |

## Security Controls Confirmed

- Passwords handled by ASP.NET Identity (`PasswordHash`); wrong-user/wrong-password responses match.
- Email verification required before login; verification/reset tokens are hashed, single-use and time-limited.
- Email verification uses a 6-digit OTP (HMAC-hashed with server-side secret, attempt-limited, 10-minute TTL) plus a fallback link; resend invalidates old OTP/link and respects a 60-second cooldown.
- Password reset remains link-based (no OTP).
- Refresh tokens are hashed server-side and delivered in an HttpOnly cookie scoped to `/api/v1/auth`.
- Refresh rotation is transactional and uses row locking plus a family-level advisory lock.
- Reusing a revoked refresh token revokes the family and emits an audit event.
- Access tokens carry `sid`; `SessionValidationMiddleware` rejects tokens for revoked/expired sessions.
- `POST /refresh` and `POST /logout` require `X-Requested-With: XMLHttpRequest`.
- Identity lockout is explicit and failed-attempt state is reset after successful verification/reset.
- Layered abuse controls: per-IP auth policy, stricter per-IP login/reset policy, per-email attempt limiter (includes verify-email-otp).
- JWT fallback is Development-only; missing or short `JWT_KEY` fails startup outside Development.
- SMTP certificate revocation is configurable and enabled by default; TLS validation errors are logged.
- Verification/reset URLs use fragments; pages clear the fragment after posting the token.
- CORS is restricted to `WEB_CORS_ORIGINS`; credentials are allowed only for those origins.

## Validation Run

- `dotnet format backend/api/Mixe.Api.csproj --verify-no-changes` — pass.
- `dotnet build backend/api/Mixe.Api.csproj --configuration Release` — 0 warnings, 0 errors.
- `dotnet ef migrations has-pending-model-changes` — no pending model changes.
- `npm run lint` — pass.
- `npm run build` — pass.
- `python3 testing/authentication/run_auth_tests.py` — 39/39 pass.
- API and web restarted with the latest builds before the final test run.

## Remaining Notes

- Full Google OIDC login cannot be exercised until `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are configured; invalid-code handling is covered.
- Local `.env` sets `BREVO_CHECK_CERT_REVOCATION=false` because strict revocation checking fails on this network; `.env.example`, CI and production defaults use `true`.
- The per-email attempt limiter is process-local memory; use a shared store if the API is scaled to multiple instances.
