# Frontend Note (living document)

Scope: `frontend/web` — the Mixe frontend. Updated as we go.

## Landing page — interactive-element inventory

Source: `frontend/web/src/components/landing-page.tsx` (`DesktopLanding` and `MobileLanding`).
Status: fresh from the Figma/FigCraft design — **not interactive yet**. There are **no `<a>` tags, `href`s, `onClick` handlers, or form submissions** on the landing page. CTA boxes are `<button>` elements with no handlers; every "link" is a styled `<span>`. Breakpoint between views is `lg` (1024px); mobile is a 390px design scaled by viewport width.

### Desktop (≥1024px) — 7 buttons + 17 links

Buttons (`<button>`):
1. Log in (nav)
2. Start Mixing (nav)
3. See how it works (hero)
4. Build my pallete (hero)
5. Discover your style (Good mixing section)
6. Style your look (Create Looks section)
7. Join Mixe (CTA)

Links (styled `<span>`):
- Nav: Products, Blog, Pricing (3)
- Underlined inline: Compare plans and pricing, Build your firstlook, Talk to the studio, Open the look builder (4)
- Footer — Product: Look builder, How it works, For designers (3)
- Footer — Studio: Pricing, Questions, The journal (3)
- Footer — social: Instagram, Pinterest, LinkedIn (3)
- Footer — `hello@mixe.studio` (1)

Small icon controls (8): 6 FAQ +/− toggles, newsletter submit arrow, "Back to top".

### Mobile (<1024px, 390px design) — 5 buttons + 13 links

Buttons (`<button>`):
1. See how it works (hero)
2. Build my pallete (hero)
3. Discover your style (Good mixing section)
4. Style your look (Create Looks section)
5. Join Mixe (CTA)
*(No nav Log in / Start Mixing.)*

Links (styled `<span>`):
- Underlined inline: Discover your style ×3, Talk to the studio (4)
- Footer — Product: Look builder, How it works, For designers (3)
- Footer — Studio: Pricing, Questions, The journal (3)
- Footer — social: Instagram, Pinterest, LinkedIn (3)

Small icon controls (8): mobile menu icon, 6 FAQ +/− toggles, newsletter submit arrow.

### Known fixes applied
- "See how it works" and "Discover your style" buttons forced to single line (`whitespace-nowrap`).
- Desktop "Color that works on real skin" label badges matched to FigCraft selection (frame + text position).
- Desktop "01 Read your tone" overlay exported from FigCraft node 209 and placed at exact bounds.
- Heading typography matched to FigCraft (Playfair italic on specific words only) in "Color that works on real skin", "Good mixing…", "How mixe works".

### Loading UX
- **Landing skeleton + pulsating logo** (`components/landing-loading.tsx`, wrapped in `app/page.tsx`): on load, renders a full-viewport skeleton mirroring both the desktop (1280px) and mobile (390px) navbar + hero + content bands, with the landing `LogoMark` pulsating (`animate-pulse`, persistent on all devices) in the nav. Real `LandingPage` mounts behind the overlay so its images/fonts load; overlay fades out once `document.fonts.ready` + `window.load` resolve (min 240ms, 3.5s safety cap), then unmounts. `LogoMark` exported from `landing-page.tsx` (no visual change).

### Interactive work done
- **FAQ accordion** ("Getting started with Mixe", desktop + mobile): all 6 items collapsed by default; clicking the plus/question toggles expansion (one open at a time) and swaps the plus/minus icon. Added answer copy for the 4 items that had none in the design; shared `FAQ_ITEMS` constant keeps desktop and mobile in sync.

### Domain (`mixe-ng.com`)
- Added `metadataBase: https://mixe-ng.com` and `openGraph.url` in `frontend/web/src/app/layout.tsx` so canonical/OG/social URLs resolve to the production domain.
- Page title is `Mixe`; "Huebox" removed from app metadata and text docs.
- Favicon replaced with the Mixe logo mark (two overlapping rounded squares): `frontend/web/src/app/icon.svg` (SVG) + regenerated `favicon.ico` (16/32/48px), wired via `metadata.icons` in `layout.tsx`.
- No hardcoded site domain in frontend code; `hello@mixe.studio` and "mixe studio" copyright are Figma design copy and left as-is.
- Frontend still connects to the API via `NEXT_PUBLIC_API_BASE_URL` (Render host). CORS/OAuth/redirect URLs are backend env vars — see `docs/frontend-to-backend-handover.md`.

### Auth console (temporary, FigCraft-styled)

Routes: `/auth`, `/auth/callback`, `/verify-email`, `/reset-password`, `/change-password` (all in `frontend/web/src/app/`). Not final product UI; wired to real backend contracts for integration testing.

- **Shared UI:** balanced Mixe logo (`components/auth-loading.tsx`) across auth pages (landing logo untouched), pulsating logo loader as the persistent loading state on all devices, `AuthFeedback`/inline notices for success/error/info, and motion-safe-gated entrance/press animations.
- **`/auth`**: register + login modes; Google sign-in link (`/api/v1/auth/google/login`) and callback code exchange; forgot-password link routes to `/reset-password`. Register collects structured First Name / Last Name (side-by-side on desktop, stacked on mobile) and sends `{ firstName, lastName, email, password }`; both required client-side (max 100 each). Email format validated client-side before submit; password fields have show/hide eye toggle; signed-in state displays `avatarUrl` (Google profile image) when present.
- **`/reset-password`**: email-only forgot-password step → `POST /api/v1/auth/forgot-password`; shows "Check your email" success state.
- **`/change-password`**: landed on from emailed reset link (`#email=...&token=...`, hash cleared after read). New + confirm password with show/hide toggles, min-8/match validation, submits `POST /api/v1/auth/reset-password`. Missing/invalid hash shows "Reset link is invalid" with link back to `/reset-password`.
- **`/verify-email`**: OTP code entry (6 digits) + resend cooldown; supports link-token verification (`#email=...&token=...`) and backend redirect outcomes (`?status=verified&email=...` → verified state with "Continue to login"; `?status=invalid` → invalid-link error with OTP/resend fallback).
- **`/auth/callback`**: preserves query/hash and forwards to `/auth` for Google exchange.
- **Client-side validation (before API call):** email format (`isValidEmail`), required fields, OTP 6 digits, new password min 8 + confirm match. Malformed email/domain-format typos are rejected locally; account existence/credentials/token validity remain backend-enforced.

## Backend coordination resolved
- Reset-email link target changed to `/change-password#email=...&token=...` (matches the split flow).
- Backend verification redirects now land on existing `/verify-email` (`?status=verified&email=...` or `?status=invalid`), no `/email-verified` needed.
- Register accepts `{ firstName, lastName, email, password }` (preferred) or legacy `{ displayName, email, password }`, deriving `displayName` — frontend can split into First/Last Name. See `docs/backend-to-frontend-notes.md` for all contract updates.

## Open items
- Landing-page buttons/links (other than FAQ toggles) not wired to routes/handlers yet.
