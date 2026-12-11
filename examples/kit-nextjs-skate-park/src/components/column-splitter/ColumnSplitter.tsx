import React, { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import componentMap from '.sitecore/component-map';
import { AppPlaceholder, ComponentRendering } from "@sitecore-content-sdk/nextjs";

/**
 * The number of columns that can be inserted into the column splitter component.
 * The maximum number of columns is 8.
 */
type ColumnNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/**
 * The width specified for each rendered column.
 * The key is the column number, and the value is the width.
 */
type ColumnWidths = {
  [K in ColumnNumber as `ColumnWidth${K}`]?: string;
};

/**
 * The styles specified for each rendered column.
 * The key is the column number, and the value is the styles.
 */
type ColumnStyles = {
  [K in ColumnNumber as `Styles${K}`]?: string;
};

interface ColumnSplitterProps extends ComponentProps {
  params: ComponentProps["params"] & ColumnWidths & ColumnStyles;
}

/**
 * Resolves the enabled column numbers from `EnabledPlaceholders`, falling back to
 * any non-empty `column-<n>-*` placeholders present on `rendering.placeholders`
 * when the parameter is missing or empty.
 */
const getEnabledColumnNumbers = (
  enabledPlaceholders: string | undefined,
  placeholders: ComponentRendering["placeholders"]
): ColumnNumber[] => {
  const explicitColumns = (enabledPlaceholders ?? "")
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((num): num is ColumnNumber => Number.isInteger(num) && num >= 1 && num <= 8);

  if (explicitColumns.length > 0) {
    return explicitColumns;
  }

  const inferredColumns = Object.entries(placeholders ?? {})
    .filter(([, items]) => Array.isArray(items) && items.length > 0)
    .map(([key]) => {
      const match = /^column-([1-8])-/.exec(key);
      return match ? (Number(match[1]) as ColumnNumber) : null;
    })
    .filter((num): num is ColumnNumber => num !== null);

  return Array.from(new Set(inferredColumns)).sort((a, b) => a - b);
};

export const Default = ({
  params,
  rendering,
  page,
}: ColumnSplitterProps): JSX.Element => {
  const { EnabledPlaceholders, RenderingIdentifier: id, styles } = params;

  const enabledColumns = getEnabledColumnNumbers(
    EnabledPlaceholders,
    rendering.placeholders
  );
  const containerClass = `row component column-splitter ${styles ?? ""}`.trimEnd();

  return (
    <div className={containerClass} id={id}>
      {enabledColumns.map((num, index) => {
        const columnWidth = params[`ColumnWidth${num}`] ?? "";
        const columnStyle = params[`Styles${num}`] ?? "";
        const columnClassNames = `${columnWidth} ${columnStyle}`.trim();

        return (
          <div key={index} className={columnClassNames}>
            <div className="row">
              <AppPlaceholder
                name={`column-${num}-{*}`}
                rendering={rendering}
                page={page}
                componentMap={componentMap}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};