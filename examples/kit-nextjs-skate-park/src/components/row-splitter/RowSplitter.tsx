import React, { JSX } from 'react';
import { ComponentRendering } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import componentMap from '.sitecore/component-map';
import { AppPlaceholder } from "@sitecore-content-sdk/nextjs";

/**
 * The number of rows that can be inserted into the row splitter component.
 * The maximum number of rows is 8.
 */
type RowNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/**
 * The styles specified for each rendered row.
 * The key is the row number, and the value is the styles.
 */
type RowStyles = {
  [K in `Styles${RowNumber}`]?: string;
};

interface RowSplitterProps extends ComponentProps {
  rendering: ComponentRendering;
  params: ComponentProps["params"] & RowStyles;
}

/**
 * Resolves the enabled row numbers from `EnabledPlaceholders`, falling back to
 * any `row-<n>-*` placeholders present on `rendering.placeholders` when the
 * parameter is missing or empty.
 */
const getEnabledRowNumbers = (
  enabledPlaceholders: string | undefined,
  placeholders: ComponentRendering["placeholders"]
): RowNumber[] => {
  const explicitRows = (enabledPlaceholders ?? "")
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((num): num is RowNumber => Number.isInteger(num) && num >= 1 && num <= 8);

  if (explicitRows.length > 0) {
    return explicitRows;
  }

  const inferredRows = Object.entries(placeholders ?? {})
    .filter(([, items]) => Array.isArray(items) && items.length > 0)
    .map(([key]) => {
      const match = /^row-([1-8])-/.exec(key);
      return match ? (Number(match[1]) as RowNumber) : null;
    })
    .filter((num): num is RowNumber => num !== null);

  return Array.from(new Set(inferredRows)).sort((a, b) => a - b);
};

export const Default = ({
  params,
  rendering,
  page,
}: RowSplitterProps): JSX.Element => {
  const enabledRowNumbers = getEnabledRowNumbers(
    params.EnabledPlaceholders,
    rendering.placeholders
  );
  const id = params.RenderingIdentifier;
  const containerClass = `component row-splitter ${params.styles ?? ""}`.trimEnd();

  return (
    <div className={containerClass} id={id}>
      {enabledRowNumbers.map((num, index) => {
        const placeholderKey = `row-${num}-{*}`;
        const rowStyles = `${params[`Styles${num}`] ?? ""}`.trimEnd();

        return (
          <div key={index} className={`container-fluid ${rowStyles}`.trimEnd()}>
            <div>
              <div className="row">
                <AppPlaceholder
                  name={placeholderKey}
                  rendering={rendering}
                  page={page}
                  componentMap={componentMap}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};