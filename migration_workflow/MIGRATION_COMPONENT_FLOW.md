# Component Migration Workflow: Sitecore XP MVC -> Next.js SitecoreAI (`common/`)

This document standardizes the component migration flow from the legacy source (`Brother.XP.sln` + `FrontEnd/`, excluding `Brother.Commerce.sln`) into generic components using **Multi-Site Theme Injection + Design Tokens (CSS Variables)**.

---

## 1. Separation of Theme, Components, and Sitecore Items
- **`src/theme/` (Dedicated Theme Layer — outside `src/components/`)**:
  - `tokens.css`: Design Tokens (`:root` defaults + `[data-site-theme="<site>"]`).
  - `theme-registry.ts`: Maps `siteName` -> `themeKey` + token overrides (falls back to `'default'` when `siteName` is missing).
  - `SiteThemeWrapper.tsx`: Wrapper that injects `data-site-theme` and CSS variables (excluded from `sitecore-tools:generate-map` component registration).
- **`src/components/common/` (Dedicated Components)**:
  - Each component lives in `Common<Name>/Common<Name>.tsx` (`Common` prefix prevents key collisions with legacy components in `.sitecore/component-map.ts`).
  - Do not modify any legacy files/components outside `common/` and `src/theme/`.
- **`authoring/items/common-components/` & `authoring/items/common-components.module.json` (Sitecore Content Serialization)**:
  - Namespace: `Feature.CommonComponents` (registered in `sitecore.json` via `authoring/items/**/*.module.json`).
  - `common.templates`: `/sitecore/templates/Feature/Common` (Data Template + Parameters Template).
  - `common.renderings`: `/sitecore/layout/Renderings/Project/Common` (Rendering pointing `componentName` = `Common<Name>`).
  - `common.variants`: `/sitecore/content/sai-sitecore/sai-sitecore/Presentation/Headless Variants/Common<Name>` (each new component with Headless Variants requires an include entry in `common-components.module.json`).

---

## 2. 6-Step Process for Each New Component

### Step 1: Gather Full Context from Legacy Source (do not extract `.git/`)
For each component to migrate, inspect all 4 sources inside `brothercms.zip`:
1. **Scriban Variants (primary source for HTML & Field names)**: `brothercms/FrontEnd/-/scriban/<ComponentName>/*/Scriban.scriban`
2. **Razor View**: `brothercms/src/Feature/<Module>/.../Views/.../<Name>.cshtml`
3. **Templates & C# Logic** (if applicable): `Templates.cs`, `*Model.cs`, `*Controller.cs` in `Brother.XP.sln` (ignore `Brother.Commerce.sln` / `src-xc/`).
4. **Styles & Scripts**: Locate by primary CSS class in `brothercms/FrontEnd/-/media/Themes/APWEB/.../sass/` and JS in `FrontEnd/`.

### Step 2: Finalize Spec & Review Before Coding
Confirm these 4 items before writing `.tsx`:
- **Name & Path**: `src/components/common/Common<Name>/Common<Name>.tsx`
- **Field Mapping Table**:
  - Text -> `Field<string>` + `<Text />`
  - RichText -> `RichTextField` + `<RichText />`
  - Image (`Desktop Image` / `Mobile Image`) -> `ImageField` + `<NextImage />`
  - Link (`CTA 1 URL` / `CTA 2 URL`...) -> `LinkField` + `<Link />`
  - Droplink (`ImageAlignment`, `TitleTag`...) -> normalized helper (`DroplinkItem | Field<string> | null`)
  - Treelist / Child Collections (`IconList`, `Categories`, `Slides`, `Items`...) -> dedicated child item template (`Common<Name>Item`) + resolver supporting both `fields.<TreelistField>` and `fields.children`
  - Placeholder -> `<AppPlaceholder />`
  - Editing mode -> `page?.mode?.isEditing ?? false`
- **Common Variants**: Consolidate common Scriban variants as named exports (`Default`, `LeftOrRightImage`, `MultipleCTAs`, `TwoBlock`, `ThreeBlock`, `FourBlock`, `FourBlockOverlay`, `BigCenterImage`, `BottomTitle`, `ActionBlock`, ...) in the same `.tsx` file, and support auto-dispatching via `params.styles` if legacy SXA classes are present. Named export names must match the item names under **Headless Variants** exactly.
- **Dynamic Data Logic** (if it is a Controller Rendering): Define the new data source (GraphQL / Edge API / Next.js Route Handler).

### Step 3: Add Design Tokens (if needed)
- Add new tokens to `:root` and `[data-site-theme="..."]` in `src/theme/tokens.css`.
- Update `CommonTokenName` or add a new `siteName` entry to `SITE_THEME_MAP` in `src/theme/theme-registry.ts`.

### Step 4: Implement the `.tsx` Component
- Use the completed reference at `src/components/common/CommonPromo/CommonPromo.tsx`.
- Import `SiteThemeWrapper` from `../../../theme/SiteThemeWrapper` and `ComponentProps` from `lib/component-props`.
- Use field fallback helpers (`pickTextField`, `pickRichTextField`, `pickImageField`, `pickLinkField`) to support both new standardized field names and legacy XP/Scriban aliases.
- Apply the 3-tier style precedence: **CMS Field Override** -> **Site Design Tokens (`--common-*`)** -> **Default `:root` Tokens**.
- For component-level SCSS migration into modular `.scss` files, follow [MIGRATION_SCSS_FLOW.md](./MIGRATION_SCSS_FLOW.md).
- Handle missing `!fields` safely (`isEditing` renders a fallback message; live mode renders empty).

### Step 5: Create Sitecore Items (SCS) & Update Module
Create `.yml` files in `sai-sitecore-ai/authoring/items/common-components/` (ensuring unique UUIDs for every item and field):
1. **Templates (`common.templates/Common/`)**:
   - Data Template: `/sitecore/templates/Feature/Common/Common<Name>` + Section + Fields.
   - Child Item Template (mandatory if the component renders child items / `Treelist` collections): `/sitecore/templates/Feature/Common/Common<Name>Item` (e.g., `Title`, `Image`, `URL`, `SubCategories`), referenced by a `Treelist` field on `Common<Name>`, and when migrating a page datasource, always create the child items under the datasource and map their `{GUID}|{GUID}` into that `Treelist` field.
   - Parameters Template (if needed): `/sitecore/templates/Feature/Common/Common<Name> Parameters`.
2. **Rendering (`common.renderings/Common/`)**:
   - `/sitecore/layout/Renderings/Project/Common/Common<Name>.yml`: set `componentName: Common<Name>`, `Datasource Template`, `Parameters Template`, `Datasource Location`.
3. **Headless Variants (`common.variants/Common<Name>/`)**:
   - Add an include entry in `authoring/items/common-components.module.json` with `path: "/sitecore/content/sai-sitecore/sai-sitecore/Presentation/Headless Variants/Common<Name>"`.
   - Create `Default.yml` and variant `.yml` files matching each named export in `Common<Name>.tsx`.

### Step 6: Register, Validate & Push to SitecoreAI
1. **Verify Next.js** inside `sai-sitecore-ai/examples/kit-nextjs-skate-park`:

```powershell
npm run sitecore-tools:generate-map
npm run type-check
npx eslint "src/components/common/**/*.{ts,tsx}" "src/theme/**/*.{ts,tsx}"
```

Verify that `.sitecore/component-map.ts` only registers `Common<Name>` (not files under `src/theme/`), and that `type-check` + `eslint` pass with 0 errors.

2. **Validate & Push Sitecore Items** from the `sai-sitecore-ai` root directory:

```powershell
dotnet sitecore ser validate
dotnet sitecore ser push -i Feature.CommonComponents
```

*(If you are not logged into SitecoreAI CLI or the token in `.sitecore/user.json` has expired, run `dotnet sitecore cloud login` before pushing.)*

---

## 3. Completed Reference Component
- **`CommonPromo`**:
  - Code: `src/components/common/CommonPromo/CommonPromo.tsx` (10 variants: `Default`, `LeftOrRightImage`, `MultipleCTAs`, `TwoBlock`, `ThreeBlock`, `FourBlock`, `FourBlockOverlay`, `BigCenterImage`, `BottomTitle`, `ActionBlock`).
  - SCS: `authoring/items/common-components.module.json` + `authoring/items/common-components/{common.templates,common.renderings,common.variants}/`.
