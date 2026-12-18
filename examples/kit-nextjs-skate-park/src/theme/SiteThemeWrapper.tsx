import React, { JSX } from 'react';
import './tokens.css';
import '../styles/common/sxa-utilities.css';
import { resolveSiteTheme, ThemeTokenOverrides } from './theme-registry';

interface SiteThemeWrapperProps {
  /** Sitecore site name (typically `page?.siteName`). Falls back to 'default' when omitted. */
  siteName?: string | null;
  /** Optional runtime CSS variable overrides (e.g. from Site Settings or CMS fields). */
  tokenOverrides?: ThemeTokenOverrides;
  className?: string;
  id?: string;
  children: React.ReactNode;
}

/**
 * Injects multi-site theme attributes and CSS variable tokens around common components.
 * Kept in src/theme/ (outside src/components/) so sitecore-tools does not register it as a rendering.
 */
export const SiteThemeWrapper = ({
  siteName,
  tokenOverrides,
  className,
  id,
  children,
}: SiteThemeWrapperProps): JSX.Element => {
  const { themeKey, tokens } = resolveSiteTheme(siteName);

  const mergedStyle: React.CSSProperties = {
    ...(tokens as React.CSSProperties | undefined),
    ...(tokenOverrides as React.CSSProperties | undefined),
  };

  return (
    <div
      data-site-theme={themeKey}
      className={className}
      id={id}
      style={Object.keys(mergedStyle).length > 0 ? mergedStyle : undefined}
    >
      {children}
    </div>
  );
};
