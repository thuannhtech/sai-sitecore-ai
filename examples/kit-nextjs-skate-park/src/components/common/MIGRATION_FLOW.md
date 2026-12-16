# Quy Trình Migrate Component: Sitecore XP MVC -> Next.js SitecoreAI (`common/`)

Tài liệu này chuẩn hóa flow migrate component từ source cũ (`Brother.XP.sln` + `FrontEnd/`, bỏ qua `Brother.Commerce.sln`) sang generic components dùng **Multi-Site Theme Injection + Design Tokens (CSS Variables)**.

---

## 1. Cấu trúc tách biệt Theme, Component & Sitecore Items
- **`src/theme/` (Theme riêng — nằm ngoài `src/components/`)**:
  - `tokens.css`: Design Tokens (`:root` mặc định + `[data-site-theme="<site>"]`).
  - `theme-registry.ts`: Map `siteName` -> `themeKey` + token overrides (fallback về `'default'` nếu thiếu `siteName`).
  - `SiteThemeWrapper.tsx`: Wrapper inject `data-site-theme` và CSS variables (không bị `sitecore-tools:generate-map` nhận nhầm thành component).
- **`src/components/common/` (Component riêng)**:
  - Mỗi component nằm trong thư mục `Common<Name>/Common<Name>.tsx` (prefix `Common` để không trùng key với component cũ trong `.sitecore/component-map.ts`).
  - Không sửa bất kỳ file/component cũ nào ngoài `common/` và `src/theme/`.
- **`authoring/items/common-components/` & `authoring/items/common-components.module.json` (Sitecore Content Serialization)**:
  - Namespace: `Feature.CommonComponents` (khai báo trong `sitecore.json` qua `authoring/items/**/*.module.json`).
  - `common.templates`: `/sitecore/templates/Feature/Common` (Data Template + Parameters Template).
  - `common.renderings`: `/sitecore/layout/Renderings/Project/Common` (Rendering trỏ `componentName` = `Common<Name>`).
  - `common.variants`: `/sitecore/content/sai-sitecore/sai-sitecore/Presentation/Headless Variants/Common<Name>` (mỗi component mới có Headless Variants cần thêm entry include vào `common-components.module.json`).

---

## 2. Quy trình 6 bước cho mỗi Component mới

### Bước 1: Thu thập đủ ngữ cảnh từ Source cũ (không giải nén `.git/`)
Với mỗi component cần migrate, đọc đủ 4 nguồn trong `brothercms.zip`:
1. **Scriban Variants (quan trọng nhất cho HTML & Field names)**: `brothercms/FrontEnd/-/scriban/<ComponentName>/*/Scriban.scriban`
2. **Razor View**: `brothercms/src/Feature/<Module>/.../Views/.../<Name>.cshtml`
3. **Templates & Logic C#** (nếu có): `Templates.cs`, `*Model.cs`, `*Controller.cs` trong `Brother.XP.sln` (bỏ qua `Brother.Commerce.sln` / `src-xc/`).
4. **Styles & Scripts**: Tìm theo class CSS chính trong `brothercms/FrontEnd/-/media/Themes/APWEB/.../sass/` và JS trong `FrontEnd/`.

### Bước 2: Lên Spec & Review trước khi code
Chốt 4 mục trước khi viết `.tsx`:
- **Tên & đường dẫn**: `src/components/common/Common<Name>/Common<Name>.tsx`
- **Bảng mapping Fields**:
  - Text -> `Field<string>` + `<Text />`
  - RichText -> `RichTextField` + `<RichText />`
  - Image (`Desktop Image` / `Mobile Image`) -> `ImageField` + `<NextImage />`
  - Link (`CTA 1 URL` / `CTA 2 URL`...) -> `LinkField` + `<Link />`
  - Droplink (`ImageAlignment`, `TitleTag`...) -> helper chuẩn hóa (`DroplinkItem | Field<string> | null`)
  - Placeholder -> `<AppPlaceholder />`
  - Editing mode -> `page?.mode?.isEditing ?? false`
- **Common Variants**: Gom các Scriban variants phổ biến thành named exports (`Default`, `LeftOrRightImage`, `MultipleCTAs`, `TwoBlock`, `ThreeBlock`, `FourBlock`, `FourBlockOverlay`, `BigCenterImage`, `BottomTitle`, `ActionBlock`, ...) trong cùng file `.tsx`, và hỗ trợ auto-dispatch theo `params.styles` nếu giữ class SXA cũ. Tên named export phải khớp chính xác với tên item trong **Headless Variants**.
- **Logic dữ liệu động** (nếu là Controller Rendering): Xác định nguồn dữ liệu mới (GraphQL / Edge API / Next.js Route Handler).

### Bước 3: Bổ sung Design Tokens (nếu cần)
- Thêm token mới vào `:root` và `[data-site-theme="..."]` trong `src/theme/tokens.css`.
- Cập nhật `CommonTokenName` hoặc thêm `siteName` mới vào `SITE_THEME_MAP` trong `src/theme/theme-registry.ts`.

### Bước 4: Viết Component `.tsx`
- Tham khảo mẫu đã hoàn thành tại `src/components/common/CommonPromo/CommonPromo.tsx`.
- Import `SiteThemeWrapper` từ `../../../theme/SiteThemeWrapper` và `ComponentProps` từ `lib/component-props`.
- Dùng các helper fallback field (`pickTextField`, `pickRichTextField`, `pickImageField`, `pickLinkField`) để hỗ trợ cả field name chuẩn mới và alias từ XP/Scriban cũ.
- Áp dụng 3 tầng ưu tiên style: **CMS Field Override** -> **Site Design Tokens (`--common-*`)** -> **Default `:root` Tokens**.
- Xử lý an toàn khi `!fields` (`isEditing` hiển thị fallback message, live render rỗng).

### Bước 5: Tạo Sitecore Items (SCS) & Cập nhật Module
Tạo file `.yml` trong `sai-sitecore-ai/authoring/items/common-components/` (đảm bảo UUID duy nhất cho từng item & field):
1. **Templates (`common.templates/Common/`)**:
   - Data Template: `/sitecore/templates/Feature/Common/Common<Name>` + Section + các Field tương ứng.
   - Parameters Template (nếu có): `/sitecore/templates/Feature/Common/Common<Name> Parameters`.
2. **Rendering (`common.renderings/Common/`)**:
   - `/sitecore/layout/Renderings/Project/Common/Common<Name>.yml`: khai báo `componentName: Common<Name>`, `Datasource Template`, `Parameters Template`, `Datasource Location`.
3. **Headless Variants (`common.variants/Common<Name>/`)**:
   - Thêm include vào `authoring/items/common-components.module.json` với `path: "/sitecore/content/sai-sitecore/sai-sitecore/Presentation/Headless Variants/Common<Name>"`.
   - Tạo `Default.yml` và các variant `.yml` khớp tên với từng named export trong `Common<Name>.tsx`.

### Bước 6: Đăng ký, Kiểm tra tự động & Push lên SitecoreAI
1. **Kiểm tra Next.js** tại thư mục `sai-sitecore-ai/examples/kit-nextjs-skate-park`:

```powershell
npm run sitecore-tools:generate-map
npm run type-check
npx eslint "src/components/common/**/*.{ts,tsx}" "src/theme/**/*.{ts,tsx}"
```

Kiểm tra `.sitecore/component-map.ts` chỉ đăng ký `Common<Name>` (không đăng ký file trong `src/theme/`), và `type-check` + `eslint` đạt 0 lỗi.

2. **Validate & Push Sitecore Items** tại thư mục gốc `sai-sitecore-ai`:

```powershell
dotnet sitecore ser validate
dotnet sitecore ser push -i Feature.CommonComponents
```

*(Nếu chưa đăng nhập SitecoreAI CLI hoặc token hết hạn trong `.sitecore/user.json`, chạy `dotnet sitecore cloud login` trước khi push).*

---

## 3. Component đã hoàn thành (Reference)
- **`CommonPromo`**:
  - Code: `src/components/common/CommonPromo/CommonPromo.tsx` (10 variants: `Default`, `LeftOrRightImage`, `MultipleCTAs`, `TwoBlock`, `ThreeBlock`, `FourBlock`, `FourBlockOverlay`, `BigCenterImage`, `BottomTitle`, `ActionBlock`).
  - SCS: `authoring/items/common-components.module.json` + `authoring/items/common-components/{common.templates,common.renderings,common.variants}/`.
