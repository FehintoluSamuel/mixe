# Responsive Screen Layout Skills

Reference for building pages that must work across mobile, tablet, and desktop. Based on the `/blog` responsive refactor.

## Use this when
- A page must be responsive across all device sizes (phone, iPad/tablet, laptop, desktop).
- A fixed FigCraft desktop frame exists, but the user wants real responsive behavior (not only a scaled desktop canvas).

## Core rule
- **Do not use a fixed absolute-positioned desktop canvas as the responsive solution.** A 1280px canvas scaled with `zoom`/transform is fragile across iPad/desktop widths and can clip, misalign, or create broken scroll behavior.
- **Translate FigCraft specs into a fluid layout**: preserve fonts, colors, spacing rhythm, content, asset choices, and visual hierarchy; express positions as responsive layout rules.

## Layout pattern
- One page structure for all sizes; change layout with breakpoints.
- Use a max-width container: `max-w-[1280px] mx-auto`.
- Use responsive horizontal padding: `px-6 md:px-10 lg:px-[54px]` (match design intent).
- Use responsive vertical spacing: `py-14 md:py-16 lg:pt-[87px] lg:pb-[101px]`.
- Prefer `flex`/`grid` over absolute coordinates for page flow.
- Keep `overflow-x-hidden` on the page root only when needed; avoid clipping scaled/positioned content containers.

## Breakpoints (Tailwind)
- Default: mobile-first.
- `sm` (`640px`): 2-column cards / small layout upgrades.
- `md` (`768px`): tablet spacing and nav spacing.
- `lg` (`1024px`): desktop nav/content layout (matches FigCraft desktop composition).

## Navigation
- Mobile/tablet: compact header + hamburger button (`lg:hidden`) with accessible `aria-label`/`aria-expanded`.
- Desktop: inline nav links and CTA buttons (`hidden lg:flex`).
- Keep header sticky when appropriate: `sticky top-0 z-50 bg-white`.
- Mobile menu: absolute panel, clear tap targets (`h-[40px]` rows), close on selection.

## Hero
- Use a real image element with `object-cover`; avoid fixed background cropping surprises.
- Set responsive heights: `h-[420px] sm:h-[480px] md:h-[560px] lg:h-[618px]`.
- Tune focal point with object position (`object-[center_20%]`) when faces/subjects crop badly.
- Place copy in a constrained block (`max-w-[328px]`) aligned to the design (right/bottom for this blog hero).
- Add a subtle gradient overlay on small screens only when text contrast/legibility needs it.

## Cards / grids
- Grid: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`.
- Gaps: explicit responsive gaps (`gap-10 sm:gap-x-8 sm:gap-y-10 lg:gap-x-[36px] lg:gap-y-[38px]`).
- Make the whole card tappable when it navigates: use `Link` as the card wrapper.
- Image crop: `object-cover object-top` for portraits/editorial images where top content matters.
- Mobile image can be taller for readability; desktop can match FigCraft thumbnail size (`lg:h-[100px] lg:w-[100px]`).
- Keep text blocks constrained (`max-w`) to avoid overly long lines on wide cards.

## Typography / design fidelity
- Preserve FigCraft fonts (`font-[family-name:var(--font-onest)]`, Playfair/DM Sans/Noto as specified).
- Preserve exact colors, weights, line-heights, tracking, and copy.
- Preserve styled text runs (e.g. italic accent words) as separate spans.
- Do not invent new copy/styles unless the user asks.

## Forms
- Use real `<form>` + `onSubmit`; `noValidate` when using custom inline validation.
- Validate with existing shared helpers when available (or a small local email check if isolated).
- Show status/errors only after submit/interaction; keep messages specific.
- Keep inputs accessible: `type="email"`, `aria-label`, `aria-invalid` when relevant.
- Newsletter endpoint: do not guess APIs; use client-side feedback unless a real endpoint exists.

## Images / assets
- Reuse exported web assets; prefer optimized WebP for photos.
- Keep SVG icons for crisp UI marks/arrows.
- Use meaningful alt text for content images; empty alt for decorative icons/images.

## Footer
- Use responsive grid: `md:grid-cols-2 lg:grid-cols-[1.35fr_0.7fr_0.7fr_1.25fr]`.
- Stack metadata/links on mobile; align horizontally on desktop.
- Keep legal/contact row readable with wrap (`flex-wrap`, `gap-x/y`).

## Pitfalls
- Fixed `w-[1280px]` + absolute coordinates for the whole page = desktop-only, breaks on iPad/narrow desktop.
- `zoom`-scaled canvases can create double-scroll/clipping when parent overflow is hidden.
- `object-center` can crop heads/tops; check `object-top` / custom object position.
- Card links must include a stable slug/id; detail routes may be built later but links should be intentional.
- Don’t change unrelated pages while fixing responsiveness.

## Checklist
- [ ] Mobile (390px): no horizontal overflow, readable type, tappable controls, images not badly cropped.
- [ ] Tablet/iPad (768–1024px): layout adapts (not tiny desktop, not broken mobile).
- [ ] Desktop (>=1024px): matches FigCraft hierarchy and key measurements.
- [ ] Nav works on all sizes.
- [ ] Cards/links have clear spacing and correct destinations.
- [ ] Forms validate and show feedback.
- [ ] `npm run build` and `npm run lint` pass.
- [ ] Hard-refresh/prod check on real viewport sizes.
