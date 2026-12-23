# Standard Workflow: Review & Auto-Update Missing Rendering Parameters After Page Migration (SXP → SitecoreAI)

This document defines the standard end-to-end workflow to **audit what is missing** after migrating a page from Sitecore XP (SXP) via Pathway, **review all changes beforehand**, and **push updates to SitecoreAI** using Sitecore CLI / Content Serialization (SCS) and `sc-marketer` MCP.

---

## When to Use This Workflow

After migrating a page with Sitecore Pathway, **Rendering Parameters** are often missing (`null`) or incomplete:
- `FieldNames` (component Headless Variant)
- `GridParameters` (Bootstrap 5 grid classes on components)
- `ColumnWidth1..8` (Bootstrap 5 grid classes on `Column Splitter`)
- `EnabledPlaceholders`, `SplitterSize` (on `Row Splitter` / `Column Splitter` — prevents showing 8 empty rows/columns by default)
- `Styles`, `Styles1..8` (CSS classes from `Presentation/Styles`)
- Unmigrated components (e.g., `Brother Block With Items`, `Search Results`)

> **MCP Note:** The `sc-marketer` MCP can read page/component/variant/style metadata for **auditing and verification**, but it does not edit `__Final Renderings` directly. Writing layout parameter updates must go through **Sitecore CLI (SCS)** or the **Authoring GraphQL API**.

---

## 6-Step Overview

```text
[1. Audit via MCP] → [2. Diff Against SXP JSON] → [3. Configure & Pull SCS YAML]
       ↓
[6. Verify via MCP] ← [5. Dry-Run & Push] ← [4. Update s:par in YAML]
```

---

## Step 1: Audit Current Page State on SitecoreAI (via MCP)

Use `sc-marketer` MCP to inspect the migrated page on SitecoreAI:

1. **Find `pageId`** (if unknown):
   - Call `get_all_pages_by_site(siteName: "sai-sitecore", language: "en")`.
2. **Check open placeholders**:
   - Call `get_page(pageId, language: "en")` → inspect `editablePlaceholders`.
   - If extra `row-1-1`..`row-8-1` or `column-1-x`..`column-8-x` placeholders appear, `EnabledPlaceholders` is missing on `Row Splitter` / `Column Splitter`.
3. **Check current component parameters**:
   - Call `get_components_on_page(pageId, language: "en")`.
   - Identify components where `parameters.GridParameters`, `parameters.FieldNames`, or `parameters.Styles` are `null`.
4. **Look up target GUIDs on SitecoreAI** (if not already in the reference table below):
   - **Headless Variants**: `get_content_item_by_path(itemPath: "/sitecore/content/sai-sitecore/sai-sitecore/Presentation/Headless Variants/<ComponentName>", language: "en")`
   - **Styles**: `get_content_item_by_path(itemPath: "/sitecore/content/sai-sitecore/sai-sitecore/Presentation/Styles", language: "en")` (verify whether the Style item exists on SitecoreAI before assigning its GUID).

---

## Step 2: Compare with SXP JSON, Scriban HTML & Prepare Review Table

Open both the SXP page export (`json_output/en_<page>_<GUID>.json`) and the mapping/Scriban export (`json_output/en_<page>_<GUID>_ai_mapping.txt`), then compare against Step 1:

1. Filter renderings under `main` (exclude `PartialDesign Dynamic Placeholder`, `header`, and `footer`).
2. **Scriban HTML-to-Component Variant Verification (Mandatory)**:
   - For every rendering with `parameterKey: "FieldNames"` in `*_ai_mapping.txt`, inspect `variantNodes[].fields.Template` (the legacy Scriban HTML/markup and CSS classes, e.g. `<div class="brother-promo-2-block">`, `<div class="banner-img-container">`).
   - Cross-check that Scriban HTML structure, field names, and CSS classes against the named export variants in the target Next.js component (`src/components/common/Common<Name>/Common<Name>.tsx`) **and** the Headless Variants in SitecoreAI (`/sitecore/content/sai-sitecore/sai-sitecore/Presentation/Headless Variants/Common<Name>`) to pick the exact matching `FieldNames` GUID (do not guess by display name alone).
3. Compare component by component in placeholder order and produce a **Pre-Update Review Table**:
   - **Missing/unmigrated components** (flag to the user if any).
   - **`Row Splitter`**: check `EnabledPlaceholders` (enable only active rows or keep empty slots as requested), `SplitterSize`, `Styles1..8`.
   - **`Column Splitter`**: check `EnabledPlaceholders` (exact column count, e.g., `1,2,3,4`), `SplitterSize`, `ColumnWidth1..8`, `Styles1..8`.
   - **Leaf Components** (`CommonBanner`, `CommonPromo`, `RichText`, etc.): check `GridParameters`, `FieldNames` (verified via Scriban HTML → Next.js variant → SitecoreAI Variant ID), `Styles`.

> **Review Rule:** Always present the exact `uid`, current `s:par`, proposed `s:par`, and any unresolved `Styles` GUIDs for confirmation before editing YAML.

---

## Step 3: Configure SCS Module & Pull YAML

1. Update `sai-sitecore-ai/authoring/items/migration-pages.module.json`:
   ```json
   {
     "$schema": "../../.sitecore/schemas/ModuleFile.schema.json",
     "namespace": "Migration.Pages",
     "items": {
       "path": "migration-pages",
       "includes": [
         {
           "name": "<page-name>",
           "path": "/sitecore/content/sai-sitecore/sai-sitecore/Home/<path-to-page>",
           "scope": "singleItem",
           "allowedPushOperations": "CreateAndUpdate"
         }
       ]
     }
   }
   ```
   - Always use `"scope": "singleItem"` and `"allowedPushOperations": "CreateAndUpdate"` so child `Data/` items are untouched.

2. Pull the item from SitecoreAI (run in `sai-sitecore-ai/`):
   ```powershell
   cd d:\Projects\migrate-sitecore\sai-sitecore-ai
   dotnet sitecore ser pull -i Migration.Pages -n nextjsstarter
   ```
   - If you see `Your refresh token was corrupted or expired`, run `dotnet sitecore cloud login` to re-authenticate in the browser, then re-run the pull command.

---

## Step 4: Update Rendering Parameters in YAML (`__Final Renderings`)

Open `sai-sitecore-ai/authoring/items/migration-pages/<page-name>/<page-name>.yml` and update `s:par="..."` on each `<r ... />` node inside `__Final Renderings`.

### XML Encoding Rules for `s:par` (Mandatory)
All special characters inside the XML `s:par="..."` attribute must be encoded properly:
- `&` → `&amp;` *(required for valid XML)*
- `{` → `%7B`, `}` → `%7D`
- `|` → `%7C`
- `,` → `%2C`

Example:
```xml
s:par="GridParameters=%7B7465D855-992E-4DC2-9855-A03250DFA74B%7D&amp;FieldNames=%7BA1B2C3D4-3002-4000-8000-000000000011%7D&amp;DynamicPlaceholderId=1"
```

### Verified GUID Reference Table

1. **Bootstrap 5 Grid Definition** *(identical GUIDs in SXP and SitecoreAI)*:
   - `col-12`: `{7465D855-992E-4DC2-9855-A03250DFA74B}`
   - `col-sm-12`: `{3DC91543-36F8-452A-BACD-F98B0C21BCF9}`
   - `col-md-6`: `{C3767F66-03BE-4587-B22C-C0D28B45C319}`
   - `col-lg-3`: `{436C37A1-CC36-4176-97C0-F1C48104E601}`
   - `col-xl-3`: `{A146032A-C690-4911-97DD-A3D3C3159AB8}`
   - `col-xxl-3`: `{5266EA70-882C-43C1-9E46-8660459EBE59}`

2. **Verified Headless Variants on SitecoreAI**:
   - `CommonBanner`:
     - `Default`: `{A1B2C3D4-3002-4000-8000-000000000010}`
     - `WithoutVideo`: `{A1B2C3D4-3002-4000-8000-000000000011}`
     - `WithoutVideoAndCTAs`: `{A1B2C3D4-3002-4000-8000-000000000012}`
     - `WithVideo`: `{A1B2C3D4-3002-4000-8000-000000000013}`
     - `WithIcon`: `{A1B2C3D4-3002-4000-8000-000000000014}`
     - `CategoryBanner`: `{A1B2C3D4-3002-4000-8000-000000000015}`
   - `CommonPromo` *(verified variants used on `about-brother`)*:
     - `Default`: `{A1B2C3D4-3001-4000-8000-000000000010}`
     - `TwoBlockWithButton`: `{A1B2C3D4-3001-4000-8000-000000000030}`
     - `FourBlockWithLinks`: `{A1B2C3D4-3001-4000-8000-000000000031}`

---

## Step 5: Dry-Run Review & Push to SitecoreAI

1. **Inspect local diff**:
   ```powershell
   git diff authoring/items/migration-pages/
   ```
2. **Run dry-run (`--what-if`)** — confirm only the target page item is marked `[U]`:
   ```powershell
   dotnet sitecore ser push -i Migration.Pages -n nextjsstarter --what-if
   ```
3. **Push to SitecoreAI**:
   ```powershell
   dotnet sitecore ser push -i Migration.Pages -n nextjsstarter
   ```

---

## Step 6: Verify Results on SitecoreAI

1. Re-run `sc-marketer` MCP checks:
   - `get_page(pageId, language: "en")` → confirm `editablePlaceholders` matches the configured rows/columns.
   - `get_components_on_page(pageId, language: "en")` → confirm `GridParameters` and `FieldNames` are populated.
2. Reload the page in **Sitecore Pages / Rendering Editor** and `localhost:3000` to verify visual layout and variants.
