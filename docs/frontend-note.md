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

### Interactive work done
- **FAQ accordion** ("Getting started with Mixe", desktop + mobile): all 6 items collapsed by default; clicking the plus/question toggles expansion (one open at a time) and swaps the plus/minus icon. Added answer copy for the 4 items that had none in the design; shared `FAQ_ITEMS` constant keeps desktop and mobile in sync.

### Domain (`mixe-ng.com`)
- Added `metadataBase: https://mixe-ng.com` and `openGraph.url` in `frontend/web/src/app/layout.tsx` so canonical/OG/social URLs resolve to the production domain.
- No hardcoded site domain in frontend code; `hello@mixe.studio` and "mixe studio" copyright are Figma design copy and left as-is.
- Frontend still connects to the API via `NEXT_PUBLIC_API_BASE_URL` (Render host). CORS/OAuth/redirect URLs are backend env vars — see `docs/frontend-to-backend-handover.md`.

### Open items
- None of the landing-page buttons/links (other than FAQ toggles) are wired to routes or handlers yet.
- `/email-verified` route referenced by backend verification redirects does not exist in `frontend/web/src/app`.
