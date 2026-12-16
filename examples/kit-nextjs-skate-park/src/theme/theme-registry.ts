export type SiteThemeKey = 'default' | 'brother' | 'skate-park';

export type CommonTokenName =
  | '--common-color-bg'
  | '--common-color-surface'
  | '--common-color-surface-alt'
  | '--common-color-text'
  | '--common-color-text-muted'
  | '--common-color-title'
  | '--common-color-primary'
  | '--common-color-primary-hover'
  | '--common-color-primary-fg'
  | '--common-color-accent-text'
  | '--common-color-border'
  | '--common-color-overlay-bg'
  | '--common-font-sans'
  | '--common-radius-card'
  | '--common-radius-card-sm'
  | '--common-radius-button'
  | '--common-radius-action-btn';

export type ThemeTokenOverrides = Partial<Record<CommonTokenName, string>>;

interface SiteThemeEntry {
  themeKey: SiteThemeKey;
  tokens?: ThemeTokenOverrides;
}

/**
 * Maps Sitecore site names (normalized to lowercase) to a theme key and optional token overrides.
 * Add new migrated sites here without touching existing components.
 */
const SITE_THEME_MAP: Record<string, SiteThemeEntry> = {
  brother: { themeKey: 'brother' },
  apweb: { themeKey: 'brother' },
  ism: { themeKey: 'brother' },
  'skate-park': { themeKey: 'skate-park' },
  skatepark: { themeKey: 'skate-park' },
  'kit-nextjs-skate-park': { themeKey: 'skate-park' },
};

/**
 * Resolves a Sitecore siteName to a registered theme entry, falling back to 'default'.
 */
export function resolveSiteTheme(siteName?: string | null): SiteThemeEntry {
  if (!siteName) {
    return { themeKey: 'default' };
  }

  const normalized = siteName.trim().toLowerCase();
  if (SITE_THEME_MAP[normalized]) {
    return SITE_THEME_MAP[normalized];
  }

  // Partial match fallback for multi-region site names (e.g. "brother-sg", "brother-au")
  const matchedKey = Object.keys(SITE_THEME_MAP).find((key) => normalized.includes(key));
  return matchedKey ? SITE_THEME_MAP[matchedKey] : { themeKey: 'default' };
}
