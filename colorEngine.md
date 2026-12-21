# Color Engine Research Progress

- Date: 2026-12-18
- Status: research and product direction only; no code changed for this work
- Product: Mixe / Huebox
- Topic: fixed model images where the user changes the outfit color, especially the top

## Objective

Define the best practical path for Mixe's core color-change feature:

- Show a fixed model in a fixed pose and scene.
- Let the user pick a color.
- Change only the selected garment color.
- Preserve the model, pose, background, lighting, folds, shadows and fabric texture.
- Suggest colors that look good instead of only offering a raw color wheel.

## Bottom line

The strongest pattern across similar tools is:

> One approved model image, one selected garment area, one chosen color, same model/pose/light/background.

For Mixe, the best MVP is **not** full AI try-on. Start with:

- a fixed model image,
- a separate top cutout/mask,
- deterministic recoloring that preserves folds/shadows/texture,
- curated color suggestions,
- cached generated variants.

Use AI recolor APIs later or as a premium fallback.

## Product landscape

### Dressika

Dressika is a consumer color-analysis app.

Flow:

1. User uploads a selfie.
2. AI detects skin tone, undertone, eye color and hair color.
3. App assigns a 12-season color type.
4. User receives clothing, makeup and hair palettes.
5. Clothing colors can be previewed on generic garment models and different fabrics.
6. Virtual wardrobe checks whether existing clothing matches the palette.

Useful lesson: personal colors and garment previews are connected, but the garment previews use controlled model/fabric templates rather than freely generating a new person every time.

Sources:

- https://coloranalysis.app/blog/how-to-use-dressika-app/
- https://coloranalysis.app/

### Colorwise Outfit Color Studio

Colorwise starts from a seasonal palette, then lets the user select a lookbook outfit and recolor individual pieces.

Useful lesson: curated base outfits make recoloring simpler and more reliable. The look is already approved; the user only changes colors.

Own-photo restyling is handled by Wardling, which shows a deliberate split between guided lookbook recoloring and harder personal-photo styling.

Sources:

- https://colorwise.me/outfit-colors
- https://forum.colorwise.me/t/how-to-build-a-capsule-wardrobe-palette/7768

### CatalogX

CatalogX is close to the Mixe product idea.

Its promise is:

- same model,
- same pose,
- same background,
- same lighting,
- only garment color changes.

It supports preset colors and custom colors, and charges one credit per variant. It also has a product photography API with a `/color-variant` endpoint.

Useful lesson: consistency across colorways is the product value, not just color changing.

Sources:

- https://catalogx.app/features/color-variants
- https://catalogx.app/features/api
- https://catalogx.app/for-brands

### Garmo

Garmo lets a user upload one photo, choose a swatch or exact hex, and generate one image per colorway.

It explicitly says these stay the same:

- model, face and pose,
- light, shadows and background,
- fabric texture, sheen and drape,
- seams, buttons and trims.

It warns that solid colors work best, multicolour prints are hard, and very dark-to-very-light changes lose detail.

Sources:

- https://garmo.studio/tools/ai-clothes-color-changer/
- https://garmo.studio/api/clothes-color-changer/

### Vtryon

Vtryon starts from an existing generated model or pose, asks the user to name the garment and color, then generates variants.

Its quality standards are useful:

- only selected garment color changed,
- model face, body and pose stayed the same,
- background and lighting consistent,
- garment design unchanged,
- no extra garment parts added,
- no unrelated color changes.

Source:

- https://vtryon.legresca.ai/guide/how-to/recolor

### Ideogram Colorways API

Technically strong option for later:

- upload one image,
- upload up to 4 masks,
- provide one hex color per mask,
- white mask pixels are recolored,
- black mask pixels are preserved,
- async generation with polling or webhook.

Source:

- https://developer.ideogram.ai/api-reference/tools/colorways.md

### PiktID Garment Recolor API

Useful for batch/product-set recoloring:

- upload 1–10 images of the same garment,
- provide reference image, hex/text or instruction,
- recolor consistently across the set,
- multiple quality levels and variations.

Source:

- https://docs.piktid.com/docs/v2/garment-recolor

### Other converging tools

The same model is visible in:

- The New Black AI
- Claid
- Photoroom
- Attiro
- Lay Flatly
- Init
- Lovpics

Common promise: upload one photo, recolor only the garment, preserve texture/folds/shadows/logos/background.

## Common rules across mature products

- Keep model, face, pose, background and lighting fixed.
- Change only the selected garment.
- Accept named colors and exact hex codes.
- Preserve fabric texture, folds, seams, print/logo placement and shadows.
- Produce one output image per color variant.
- Best inputs are clean, mid-tone, evenly lit source images.
- Hard cases:
  - very dark to very light,
  - shiny fabrics,
  - multicolour prints,
  - two garments with the same color,
  - close-up edges near skin or hair,
  - exact Pantone/dye matching.

## Implementation options

### Option A — static cutout + deterministic recolor

Best MVP.

Assets:

- `model_background.png`
- `bottom_and_accessories.png`
- `top_base.png`
- `top_mask.png`
- `top_shadows.png`
- `top_texture.png`

Process:

1. Convert target color to perceptual space: Lab, OKLCH or HSV.
2. Preserve per-pixel lightness/folds.
3. Shift hue and chroma only.
4. Reintroduce shadows/highlights.
5. Feather the mask edge.
6. Cache result by `model_id + garment_id + color_hex`.

Pros:

- instant,
- cheap,
- no external API,
- exact model/pose/background,
- predictable,
- works with Figma-made static models.

Cons:

- needs clean layered assets,
- satin/silk/denim realism is limited,
- not suitable for arbitrary uploaded photos.

### Option B — precomputed AI variants

Generate a limited set of colorways offline, then serve cached images.

Pros:

- better realism,
- instant for users,
- cost paid once per variant.

Cons:

- less flexible for arbitrary custom hex,
- each image needs QA,
- vendor output can drift.

### Option C — on-demand AI recolor API

User picks color → API job → webhook/polling → cached result.

Pros:

- supports custom colors,
- better fabric detail,
- good premium feature.

Cons:

- latency,
- per-image cost,
- failure handling and moderation needed,
- output consistency must be checked.

### Option D — full generative try-on or regeneration

Not recommended first.

Pros:

- flashy,
- flexible.

Cons:

- model drift,
- pose drift,
- background drift,
- garment design changes,
- expensive and slower,
- poor fit for a controlled Figma lookbook.

## Why cutout + shading works

Textile recoloring research supports the same practical structure:

- decompose image into structure/cartoon and texture,
- segment editable regions,
- recolor in Lab color space,
- fuse texture back in to preserve fabric surface detail.

Research sources:

- Structure-aware fabric recoloring: https://doi.org/10.1080/10589759.2026.2731266
- Wasserstein variational fabric recoloring: https://ieeexplore.ieee.org/document/11314625
- PASTEL editable palette layers: https://doi.org/10.1111/cgf.70638
- Weak segmentation-guided GAN with useful quality criteria: https://arxiv.org/abs/2610.16620
- FabricTryOn, material re-texturing while preserving geometry/lighting: https://dl.acm.org/doi/10.1145/3799902.3811105

Practical lesson: separate color from light/texture first, then recolor only the color layer.

## Color suggestion logic

Two separate problems:

1. Recoloring: make the top actually look like the chosen color.
2. Suggesting colors: decide which colors to recommend.

Mature systems use perceptual color math, not random color-wheel rules.

Common signals:

- temperature: warm/cool/neutral,
- depth: light/mid/deep,
- clarity/chroma: muted/clear,
- contrast between skin/hair/eyes or garment pieces,
- CIEDE2000 perceptual distance in Lab space,
- harmony roles: base, secondary, neutral, accent,
- 60-30-10 outfit distribution.

Sources:

- The Outfit Planner method: https://theoutfitplanner.com/en/metodo
- Color Analysis Scan methodology: https://coloranalysisscan.com/methodology
- ChromaFit, Delta-E/LAB palette matching: https://github.com/jahid4k/chromafit
- Clothing color harmony model: https://link.springer.com/article/10.1186/s40691-025-00433-y
- Learning color compatibility in outfits: https://arxiv.org/html/2007.02388
- Casadi outfit builder: https://casadi.co/tools/outfit-builder
- Swatches clothes color wheel: https://swatches.page/color-wheel-for-clothes

Important caveat: seasonal color analysis is a styling convention, not exact science. Good products show confidence and allow user override instead of forcing a verdict.

## Recommended Mixe MVP

### Core experience

- User opens a fixed model look.
- User selects the top.
- User picks from curated swatches or custom hex.
- Top recolors immediately.
- Suggested swatches are grouped as:
  - best with your palette,
  - safe neutrals,
  - bold options,
  - matches your saved colors.
- User can save/share the look.

### Color engine

Start deterministic:

- Lab/OKLCH recoloring,
- preserve luminance/folds,
- preserve shadows,
- soft mask edges,
- cached variants,
- no selfie analysis required.

Then add user color profile later:

- simple quiz first: warm/cool, light/deep, muted/clear,
- optional selfie analysis later,
- score each suggested color with CIEDE2000,
- show plain-language reason: soft, bold, neutral, closer to warm palette.

### Asset requirements

Designer should export each model with layers:

- full model background,
- bottom, shoes and accessories,
- top garment base,
- top mask,
- top shadow/fold layer,
- top fabric texture layer where useful.

If layered files are impossible, the fallback is precomputed AI variants for a limited color set.

## Quality checks

Check every generated colorway for:

- color accuracy against the target hex,
- no color spill onto skin/hair/bottom/background,
- edge quality where top meets skin or another garment,
- fabric texture retained,
- folds and highlights still readable,
- model/pose/background unchanged,
- dark-to-light and light-to-dark extremes,
- prints and trims preserved.

Use these as product acceptance tests before showing variants to users.

## Anti-patterns

- Do not recolor a flattened image with CSS filters.
- Do not start with full generative try-on.
- Do not claim exact Pantone/dye accuracy.
- Do not require selfie color analysis in v1.
- Do not support arbitrary uploaded photos in v1.
- Do not overcomplicate the first version with segmentation.

## Phased roadmap

### Phase 1 — fast static recolor

- 3–5 fixed models,
- layered top cutouts,
- curated swatches,
- custom hex,
- cached variants.

### Phase 2 — color suggestions

- simple profile quiz,
- light personal palette system,
- CIEDE2000 scoring,
- “why this color” explanations.

### Phase 3 — premium AI variants

- external recolor API,
- async jobs,
- webhook/polling,
- regenerate/review flow.

### Phase 4 — user upload

- garment segmentation,
- on-model preview,
- stronger moderation and QA.

## Open decisions

- Will the designer provide layered Figma exports?
- Is the MVP limited to tops only, or also dresses/jackets?
- Should custom hex be available in v1 or only curated swatches?
- Should color suggestions be profile-based from day one, or palette-curated first?
- Should AI recolor APIs be used only as fallback/premium?
