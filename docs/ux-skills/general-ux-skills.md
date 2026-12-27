# General UX Skills

Guidelines for building new Mixe pages, distilled from the UX problems we hit and solved while building the landing page, `/blog`, and the blog post template. Read `docs/responsiveScreenLayoutSkills.md` for layout/breakpoints and `docs/mixe-design-system.md` for colour/type tokens; this file covers the **interaction, motion, feedback, persistence, and compaction** layer.

## Motion language (enforce on every device)
- Easing: `Ease-in Ease-out` via `--ux-ease` (`cubic-bezier(0.4, 0, 0.2, 1)` or equivalent). **Never Linear.**
- Duration: short, 200–300ms for UI responses; up to 500ms for content reveals. Anything slower feels sluggish.
- Stagger: reveal successive elements with a few ms of `transitionDelay` (e.g. `60ms`, `120ms`), not big jumps.
- Button press: scale down on `:active` and spring back (`.ux-press` + `@keyframes ux-press-spring` to `0.96` then `1`). Apply `.ux-press` to every button/link control.
- Menus/popovers: **grow out of the tapped button** (`.ux-menu-grow`, `transform-origin: 100% 0`, scale `0.55 → 1` + opacity), not a generic fade.
- Loading: pulsating logo/element (`.ux-logo-pulse`, 1200ms infinite).
- Form fields: clear focus state (`.ux-field:focus-within` dark border + `outline: 2px solid #2B2C31` + subtle `#FAFAF8` background); error state uses `#B94B45`.
- Entrances: `.ux-enter` (fade-rise 10px), `.ux-fade` (opacity), `.ux-mode`, `.ux-pop`, `.ux-scale-in` — reuse the shared keyframes in `src/app/globals.css`.

## CRITICAL: do not let reduced-motion silently kill the experience on mobile
- We hit this on the post page: `@media (prefers-reduced-motion: reduce)` disabled **all** `.ux-*` animations and reveals, and mobile OSes commonly have Reduce Motion on by default while desktop does not — so desktop showed the full motion experience and mobile showed none.
- **Rule:** keep the designed UX motion active on all devices. If you scope reduced-motion suppression, limit it to non-essential decorative/ambient motion (e.g. `.hero-morph-*`), never to the core reading/interaction feedback.
- Mirror this in JS: don't short-circuit `IntersectionObserver`/reveal logic on `prefers-reduced-motion`.

## Scroll reveal (`.ux-reveal`)
- Base: `opacity: 0; transform: translateY(18px); transition: opacity 500ms var(--ux-ease), transform 500ms var(--ux-ease);` and `[data-visible="true"] { opacity: 1; transform: none; }`.
- Use `IntersectionObserver` with `threshold: 0` and a forgiving `rootMargin` (e.g. `"0px 0px 40px 0px"`), then `observer.disconnect()` once visible.
- **Always add a safety fallback timer** (~900ms) that sets `visible = true`, so a tall element or a flaky mobile Safari observer never leaves content stuck invisible at `opacity: 0`.
- Never hide critical content behind a reveal that can fail to fire.

## Sticky navigation & progress
- Sticky header: `sticky top-0 z-50 bg-white`.
- **Gotcha we hit:** `overflow-x-hidden` on `<main>` (or any ancestor) silently breaks `position: sticky` — the nav scrolls away. Use `overflow-x-clip` on `<main>` instead; it prevents horizontal overflow without creating a scroll container.
- Reading progress: a thin bar (e.g. 2px) directly under the sticky nav driven by scroll position `(scrollY / (scrollHeight - innerHeight)) * 100`, with `role="progressbar"` and appropriate `aria-*` values. Keep the calculation on `scroll` + `resize` (passive listeners, cleaned up on unmount).

## Footer compaction (mobile-first)
- Use the compact footer pattern proven on `/blog` and the post page:
  - Stack the brand block on mobile.
  - Two-column links (Product / Studio) on mobile that expand to full columns on desktop.
  - Full-width newsletter form on mobile.
  - Hide the "back to top" control on mobile (`hidden sm:flex`) to reduce clutter.
- Align columns intentionally on mobile: e.g. right-align the Studio column (`items-end text-right lg:items-start lg:text-left`) to match the landing page footer rhythm.
- **Contrast:** don't ship low-contrast meta text. `#9B9488` on `#F8F7F5` failed; lift secondary footer text to `#76787C` (Medium Grey token).

## Secure-context traps (clipboard / share)
- `navigator.clipboard.writeText` and `navigator.share` require a **secure context** (HTTPS or `localhost`). On desktop `localhost` works, but a phone on `http://<LAN-IP>:3000` is NOT secure — so both are undefined and fail with "couldn't copy link".
- **Always provide a fallback** using a hidden `<textarea>` + `document.execCommand("copy")` for plain-HTTP/LAN testing, and handle failure gracefully with an actionable toast (e.g. "Copy blocked by this browser — use the address bar").
- `navigator.share` should fall through to the copy helper when unavailable or when the user aborts (ignore `AbortError`).

## Persistence of user preferences
- Persist per-reader choices in `localStorage` (e.g. text size, saved/bookmark) so they survive reloads.
- Read stored values **after mount** via `requestAnimationFrame` (not synchronously in the effect body — React's `set-state-in-effect` lint rule flags synchronous `setState` in effects, and it avoids hydration mismatches). Cancel the frame in cleanup.
- Wrap all `localStorage` get/set in `try/catch` (storage can be blocked in private mode).

## Accessibility baseline (non-negotiable)
- Skip-to-content link: `sr-only focus:not-sr-only focus:fixed ...` as the first focusable element.
- Visible focus rings: `:where(a, button, input, [tabindex]):focus-visible { outline: 2px solid #2B2C31; outline-offset: 3px; }`.
- Semantic roles/labels: `aria-pressed` on toggles, `aria-expanded`/`aria-controls` on disclosures, `aria-label` on icon-only buttons, `role="status"` for toasts, `role="progressbar"` for progress.
- Real `<button>` for actions and `<Link>` for navigation; whole cards that navigate should be wrapped in `Link`.

## Responsive & image hygiene
- Never scale a fixed desktop canvas with `zoom`/transform — build one fluid layout (`max-w-[1280px] mx-auto`, responsive padding, `flex`/`grid`) per `docs/responsiveScreenLayoutSkills.md`.
- **Device-consistent UX:** don't gate whole UX features behind breakpoints (e.g. `min-[1600px]` only). Every device should get the same control set and motion; only the arrangement may adapt.
- **Image crop:** check source aspect ratio before choosing the frame. Portrait/editorial cards cropped into `aspect-[16/10]` with `object-cover` slice the top off — use a portrait frame (`aspect-[4/5]`) with `object-cover object-top` (see `/blog` and post "Keep reading"). Verify focal point; tune with `object-[center_20%]` when needed.
- Tap targets ≥ 34–40px on mobile; readable body type (≥ 15px), comfortable line-height.

## Feedback patterns
- Toast: `role="status"`, fixed bottom-centre (`fixed bottom-6 left-1/2 -translate-x-1/2`), `.ux-fade` entrance, auto-dismiss ~2600ms, single reusable timer cleared on re-trigger and unmount.
- Forms: inline validation shown after interaction, specific messages, success/error states in the design-system status colours.
- Smooth scrolling with `scrollIntoView({ behavior: "smooth", block: "start" })` and `scroll-mt-*` on anchor targets so sticky nav doesn't cover headings.

## Verification loop (every page)
- [ ] `npm run build` and `npm run lint` pass (0 errors; warnings are known `<img>`/unused-var noise).
- [ ] Restart production server (`next dev` is not used here), confirm routes return 200 and check rendered HTML for key classes.
- [ ] Test on **real mobile and desktop viewports**; hard-refresh/private-window to bypass cache.
- [ ] Verify animations run on mobile (Reduce Motion is often on by default), sticky nav stays put, footer is compact, images aren't top-cropped, clipboard/share work over HTTP LAN.
- [ ] Commit and push only when asked; keep unrelated pages untouched.

## Reference implementations
- General shell / nav / compact footer: `frontend/web/src/components/blog-page.tsx`.
- Full reading UX template: `frontend/web/src/components/finding-your-personal-style-post.tsx` and `docs/ux-skills/blog-ux-skills.md`.
- Shared motion keyframes/utilities: `frontend/web/src/app/globals.css`.
