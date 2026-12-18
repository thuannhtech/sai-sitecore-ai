# Style Migration Workflow: Legacy SXP Sass -> Modular Component CSS (`common/`)

This document defines the standard workflow for migrating legacy SCSS from `brothercms.zip` into clean, modular `.css` files in `examples/kit-nextjs-skate-park`, keeping each component's styles isolated and easy to maintain without requiring Sass compilation.

---

## 1. Architecture & Principles

- **Native CSS (no `sass` dependency required)**: Modern CSS supports native nesting (`& .child { ... }`), CSS custom properties (`var(--common-*)`), `@media`, and `color-mix(...)` directly through PostCSS/Next.js.
- **Keep Tailwind CSS v4 separate**: `src/assets/main.css` loads `@import 'tailwindcss';` and `@plugin 'tailwind-bootstrap-grid'`. Keep that file untouched.
- **Co-located component stylesheets**: Every component under `src/components/common/` owns its own `Common<Name>.css` file, imported directly by `Common<Name>.tsx`.

---

## 2. Folder Structure

```text
src/
├── styles/
│   └── common/
│       └── sxa-utilities.css    # Shared SXA/row utility classes (mb-2, mb-4, mw-13, promo-4-blocks-container, etc.)
├── components/
│   └── common/
│       ├── CommonAccordion/
│       │   ├── CommonAccordion.tsx
│       │   └── CommonAccordion.css
│       ├── CommonBackgroundPromo/
│       │   ├── CommonBackgroundPromo.tsx
│       │   └── CommonBackgroundPromo.css
│       ├── CommonBanner/
│       │   ├── CommonBanner.tsx
│       │   └── CommonBanner.css
│       ├── CommonBannerCarousel/
│       │   ├── CommonBannerCarousel.tsx
│       │   └── CommonBannerCarousel.css
│       ├── CommonIcons/
│       │   ├── CommonIcons.tsx
│       │   └── CommonIcons.css
│       └── CommonPromo/
│           ├── CommonPromo.tsx
│           └── CommonPromo.css
└── theme/
    └── tokens.css               # Multi-site Design Tokens (--common-*)
```

> **Rule:** Never place component styles inside `src/theme/` (except `tokens.css`), and never register style files in `.sitecore/component-map.ts`.

---

## 3. 5-Step Style Migration Process (Per Component)

### Step 1: Locate Legacy SCSS in `brothercms.zip`
Search by the component's primary CSS class (from Scriban/Razor) inside:
- `brothercms/FrontEnd/-/media/Themes/APWEB/Global/Global/sass/brother/`
  - `component-brothers-promo.scss` → `CommonPromo.css`
  - `component-brother-banner.scss` → `CommonBanner.css`
  - `component-brother-custom-accordion.scss` → `CommonAccordion.css`
  - `component-brother-icons.scss` → `CommonIcons.css`
  - `component-brother-carousel.scss` → `CommonBannerCarousel.css`
  - `brother-common-styles.scss` → `src/styles/common/sxa-utilities.css`

### Step 2: Separate Design Tokens vs. Component Structure
- **Site-specific visual tokens** (brand colors, primary/secondary buttons, fonts, radii) → reference CSS variables `--common-*` from `src/theme/tokens.css`.
- **Component layout, spacing, responsive breakpoints, variant modifiers, and pseudo-elements** → place in `Common<Name>/Common<Name>.css`.

### Step 3: Convert Legacy Sass Constructs to Standard CSS
1. **Sass variables (`$screensmmax`, `$screenmdmin`, `$promo-bg`)** → replace with standard CSS media queries (`639px`, `767px`, `991px`, `1199px`) and `var(--common-*)` tokens.
2. **Sass color functions (`darken()`, `rgba($var, ...)`)** → replace with `color-mix(in srgb, var(--common-...) ..., ...)` or token variables.
3. **Scope selectors** under the component root class (e.g., `.common-promo`, `.common-banner`, `.common-accordion`, `.common-icons`, `.common-background-promo`, `.common-banner-carousel`) so rules never leak into Header, Footer, or legacy `src/components/`.
4. **Fix asset `url(...)` paths**: point legacy `/~/media/...` or `/-/media/Themes/...` URLs to `/images/...` or `src/assets/images/...`.

### Step 4: Import into `Common<Name>.tsx`
Import the CSS file at the top of the component:
```tsx
import './Common<Name>.css';
```
Maintain the 3-tier style precedence:
1. **CMS Field Override** (inline `style` from datasource fields like `CTA 1 Background Color`, `Text Color`)
2. **Site Design Tokens** (`--common-*` via `SiteThemeWrapper`)
3. **Component `.css` + `:root` Defaults**

### Step 5: Verify Build & Visual Output
Run from `examples/kit-nextjs-skate-park`:
```powershell
npm run type-check
npx eslint "src/components/common/**/*.{ts,tsx}"
npm run build
```
- Confirm build passes with 0 errors.
- Verify responsive breakpoints (`< 640px`, tablet, desktop) on `localhost:3000` and in **Sitecore Pages / Rendering Editor**.
