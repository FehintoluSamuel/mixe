# Blog UX Design Skills

Template: `frontend/web/src/components/finding-your-personal-style-post.tsx` (the `/blog/finding-your-personal-style` UX upgrade) with shared motion utilities in `frontend/web/src/app/globals.css`. Use this as the blueprint when building or upgrading any blog/article page. Pair with `docs/ux-skills/general-ux-skills.md` for the general rules and `docs/responsiveScreenLayoutSkills.md` for layout/breakpoints.

## Component anatomy
A blog post is one `"use client"` component rendering, in order:
1. Skip-to-content link.
2. `<Nav progress={...} />` — sticky header with a 2px reading-progress bar right underneath.
3. `<article id="article-content">` — max-width container (`max-w-[1280px]`, `px-6 md:px-10 lg:px-[80px]`), containing:
   - Header block (`Back to Blog`, `<h1>`, meta `Style & Trends | N min read`) in a `<Reveal>`.
   - Unified reading toolbar (jump menu, A/A+ text size, Save, Copy link, Share) in a `<Reveal delay={60}>`.
   - Collapsible "In this article" TOC panel (`.ux-menu-grow`).
   - Hero image + caption in a `<Reveal delay={80}>` (zoomable).
   - Body sections, each with an `id` matching `SECTIONS`, wrapped in `<Reveal>`.
   - Inline image + caption (zoomable).
   - Closing CTA ("Explore your style with Mixe →").
   - "Keep reading" related-post card grid.
4. `<Footer />` — compact mobile footer (see general skills).
5. `<Lightbox>` (when `zoom` set) and toast (`role="status"`).

## State hooks
```ts
const [progress, setProgress] = useState(0);
const [activeSection, setActiveSection] = useState(SECTIONS[0].id);
const [tocOpen, setTocOpen] = useState(false);
const [largeText, setLargeText] = useState(false);
const [saved, setSaved] = useState(false);
const [toast, setToast] = useState<string | null>(null);
const [zoom, setZoom] = useState<ZoomImage | null>(null);
const toastTimer = useRef<number | null>(null);
```

## Data definitions
- `SECTIONS = [{ id, label }, ...]` — one entry per numbered heading; `id` is used both for the TOC jump and the section anchor (`scroll-mt-[140px]` so the sticky nav doesn't cover it).
- `RELATED_POSTS = [{ slug, img, title }, ...]` — cards link to `/blog` (or the real detail route when built). Use a stable slug even if the route isn't live yet.

## Feature specs

### 1. Reading progress
- One scroll listener (passive) updates `progress` and `activeSection` together, plus a `resize` listener; remove both and clear `toastTimer` on unmount.
- `max = document.documentElement.scrollHeight - window.innerHeight`; `progress = max > 0 ? clamp((scrollY / max) * 100, 0, 100) : 0`.
- `activeSection`: last section whose `getBoundingClientRect().top <= 180`.
- Bar rendered under the sticky nav with `role="progressbar"`, `aria-valuenow`, `aria-valuemin={0}`, `aria-valuemax={100}`, width `${progress}%`.

### 2. In-article jump menu (persistent on ALL devices)
- A single "In this article" pill button (`aria-expanded`, `aria-controls="article-toc"`) toggles a `.ux-menu-grow` dropdown listing `SECTIONS`.
- Active section highlighted (`bg-[#F8F7F5] font-medium text-[#17181B]`); others `#76787C`.
- Jump with `scrollIntoView({ behavior: "smooth", block: "start" })` then `setTocOpen(false)`.
- **Lesson learned:** do NOT split mobile pill vs `min-[1600px]` fixed side TOC — that made the experience differ by device. One control set on every screen size; only arrangement adapts.

### 3. Unified reading toolbar (no breakpoint gating)
- Pill row: jump menu, `A`/`A+` size toggle (`aria-pressed`), Save (`aria-pressed`), Copy link, Share. All `h-[34px]`, `rounded-[9999px]`, `border-[#E5DED2]`, `bg-white`, `.ux-press`, `font-dm-sans text-[12px]`.
- **Enforce every button on mobile and desktop** — never hide a UX control behind a breakpoint.

### 4. Text size + Save persistence
- `bodySize`: standard `text-[15px] sm:text-[17px] lg:text-[20px]`, large `text-[17px] sm:text-[19px] lg:text-[23px]`; apply to body and scale the closing CTA too.
- Persist in `localStorage` keys `mixe:text-size:finding-your-personal-style` (`"large"`/`"standard"`) and `mixe:saved:finding-your-personal-style` (`"1"`/`"0"`).
- Hydrate after mount in `requestAnimationFrame` (avoid synchronous `setState` in effect; cancel frame in cleanup); wrap in `try/catch`.

### 5. Copy link & Share (HTTP-safe)
- `copyText(text)`: try `navigator.clipboard.writeText` only when `window.isSecureContext`; otherwise fall back to a hidden `<textarea>` + `document.execCommand("copy")`, then remove the node. Return boolean.
- `copyLink`: `showToast(ok ? "Link copied to clipboard" : "Copy blocked by this browser — use the address bar")`.
- `share`: if `navigator.share`, call with `{ title, url: window.location.href }`, return on success, ignore `AbortError`; otherwise fall through to `copyLink()`.
- **Lesson learned:** `navigator.clipboard`/`share` fail on `http://<LAN-IP>` (mobile testing) while working on desktop `localhost`. The `execCommand` fallback is mandatory.

### 6. Image zoom + captions
- `ZoomImage = { src: string; alt: string; caption: string }`.
- Wrap each editorial image in a `<button aria-label="Zoom in on ...">` with `cursor-zoom-in overflow-hidden`; below it render a caption (`<figcaption>` or small `<p>`).
- `<Lightbox>`: `.ux-fade`, `fixed inset-0 z-[100] bg-black/85`, `object-contain` image (`max-h-[82vh]`), close button, Escape key + backdrop click to close.

### 7. Scroll reveal (`.ux-reveal`)
- `Reveal({ children, className, delay })` with `data-visible` and `style={{ transitionDelay: `${delay}ms` }}`.
- `IntersectionObserver` with `threshold: 0`, `rootMargin: "0px 0px 40px 0px"`, disconnect on intersect, **plus a 900ms safety timeout** so content is never stuck at `opacity: 0` on mobile Safari.
- Keep `.ux-reveal` animation active regardless of `prefers-reduced-motion` (see general skills): this was why mobile previously showed no animations.

### 8. "Keep reading" cards
- Grid `grid gap-6 sm:grid-cols-2 lg:grid-cols-3`; whole card is a `Link` (`group flex flex-col overflow-hidden rounded-[12px] border border-[#E5DED2] bg-white`).
- **Image frame:** `aspect-[4/5] w-full overflow-hidden bg-[#F8F7F5]` with `<img className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03]" />`.
- **Lesson learned:** blog card sources are portrait (`0.67–1.0`); `aspect-[16/10]` + `object-cover` cropped the top off. Always match the frame to source aspect and anchor `object-top`.
- Card body: title `font-onest text-[16px] font-medium leading-[1.35]` + "Read on the journal →" `font-dm-sans text-[11px] text-[#76787C]`.

### 9. Toast
- `showToast(message)` sets `toast`, clears any previous `toastTimer`, auto-clears after 2600ms.
- Render `toast && <div role="status" className="ux-fade fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 ...">`.

## Typography fidelity (from FigCraft)
- Back to Blog: `12px` SemiBold `#17181B`.
- `<h1>`: desktop `36px` Medium `159%`; mobile `22px / 28px`.
- Meta line: desktop `16px` SemiBold `195%`; mobile `13px / 15px`.
- Body: desktop `20px` Light `214%`, justified on mobile / left on desktop (`text-justify lg:text-left`); numbered headings and the closing bold line use `font-bold` (FigCraft `styledRuns` Bold 700).
- Footer meta: `#76787C` (lifted from `#9B9488` for contrast).

## Checklist for a new blog post
- [ ] Same toolbar and jump menu on all devices; no breakpoint-gated UX.
- [ ] Progress bar under sticky nav; `<main>` uses `overflow-x-clip` (not `-hidden`).
- [ ] Reveals animate on mobile (no reduced-motion kill switch), with 900ms fallback.
- [ ] Copy/Share have HTTP `execCommand` fallback.
- [ ] Text size + Save persist via `localStorage`.
- [ ] Images: portrait frame + `object-top`, zoom + captions, no top cropping.
- [ ] Skip link, focus-visible rings, `aria-*` on all controls, `role="status"` toast.
- [ ] Compact mobile footer with `#76787C` meta and right-aligned Studio column.
- [ ] `npm run build` + `npm run lint` clean; hard-refresh on mobile + desktop to verify.
