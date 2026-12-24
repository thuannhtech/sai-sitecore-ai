'use client';

import React, { JSX, useState } from 'react';
import {
  Field,
  LinkField,
  Link as ContentSdkLink,
  RichText as ContentSdkRichText,
  RichTextField,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { SiteThemeWrapper } from '../../../theme/SiteThemeWrapper';
import './CommonComparisonTable.css';

export interface ComparisonColumnItemFields {
  Title?: Field<string>;
  Description?: RichTextField;
  Row1Label?: Field<string>;
  Row1Value?: RichTextField;
  Row2Label?: Field<string>;
  Row2Value?: RichTextField;
  CTAURL?: LinkField;
}

export interface ComparisonColumnNode {
  id?: string;
  name?: string;
  fields?: ComparisonColumnItemFields;
}

export interface CommonComparisonTableFields {
  SectionTitle?: Field<string>;
  TitleTag?: Field<string>;
  HTMLID?: Field<string>;
  Columns?: ComparisonColumnNode[] | Field<string>;
  children?: ComparisonColumnNode[];
  [key: string]: unknown;
}

export type CommonComparisonTableProps = ComponentProps & {
  fields?: CommonComparisonTableFields;
  isPageEditing?: boolean;
};

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4';

const resolveHeadingTag = (field?: Field<string>, fallback: HeadingTag = 'h2'): HeadingTag => {
  const raw = field?.value?.trim().toLowerCase();
  return raw === 'h1' || raw === 'h2' || raw === 'h3' || raw === 'h4' ? raw : fallback;
};

const resolveColumns = (fields: CommonComparisonTableFields): ComparisonColumnNode[] => {
  const fromTreelist = Array.isArray(fields.Columns) ? fields.Columns : [];
  const fromChildren = Array.isArray(fields.children) ? fields.children : [];
  return fromTreelist.length > 0 ? fromTreelist : fromChildren;
};

export const Default = (props: CommonComparisonTableProps): JSX.Element => {
  const { fields, params, page, isPageEditing } = props;
  const isEditing = isPageEditing ?? page?.mode?.isEditing ?? false;
  const [openAccordionIdx, setOpenAccordionIdx] = useState<number | null>(0);

  if (!fields) {
    if (!isEditing) return <></>;
    return (
      <SiteThemeWrapper
        siteName={page?.siteName}
        className={`common-comparison-table ${params?.styles || ''}`.trim()}
      >
        <div className="p-6 border border-dashed border-[var(--common-color-border)] rounded-[var(--common-radius-card-sm)] text-[var(--common-color-text-muted)] text-sm">
          CommonComparisonTable: Please assign a datasource item.
        </div>
      </SiteThemeWrapper>
    );
  }

  const columns = resolveColumns(fields);
  const titleTag = resolveHeadingTag(fields.TitleTag, 'h2');
  const htmlId = fields.HTMLID?.value || params?.RenderingIdentifier || undefined;

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-comparison-table ${params?.styles || ''}`.trim()}
      id={htmlId}
    >
      <section className="comparison-table-section" aria-label={fields.SectionTitle?.value || 'Programmes comparison'}>
        {(fields.SectionTitle?.value || isEditing) && (
          <ContentSdkText
            field={fields.SectionTitle}
            tag={titleTag}
            className="comparison-table-heading"
          />
        )}

        {/* Desktop 4-column comparison matrix */}
        <div className="comparison-table-grid">
          {columns.map((col, idx) => {
            const colFields = col.fields || {};
            const hasCta = Boolean(colFields.CTAURL?.value?.href || colFields.CTAURL?.value?.text || isEditing);

            return (
              <article key={col.id || col.name || idx} className="comparison-col-card">
                <div className="comparison-col-header">
                  {(colFields.Title?.value || isEditing) && (
                    <ContentSdkText
                      field={colFields.Title}
                      tag="h3"
                      className="comparison-col-title"
                    />
                  )}
                </div>

                <div className="comparison-col-body">
                  {(colFields.Description?.value || isEditing) && (
                    <div className="comparison-col-desc">
                      <ContentSdkRichText field={colFields.Description} />
                    </div>
                  )}

                  {(colFields.Row1Label?.value || colFields.Row1Value?.value || isEditing) && (
                    <div className="comparison-col-metric">
                      <div className="comparison-metric-label">
                        <ContentSdkText field={colFields.Row1Label} />
                      </div>
                      <div className="comparison-metric-value">
                        <ContentSdkRichText field={colFields.Row1Value} />
                      </div>
                    </div>
                  )}

                  {(colFields.Row2Label?.value || colFields.Row2Value?.value || isEditing) && (
                    <div className="comparison-col-metric">
                      <div className="comparison-metric-label">
                        <ContentSdkText field={colFields.Row2Label} />
                      </div>
                      <div className="comparison-metric-value">
                        <ContentSdkRichText field={colFields.Row2Value} />
                      </div>
                    </div>
                  )}
                </div>

                {hasCta && colFields.CTAURL && (
                  <div className="comparison-col-footer">
                    <ContentSdkLink
                      field={colFields.CTAURL}
                      className="comparison-col-cta"
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Mobile dark-header accordion */}
        <div className="comparison-mobile-accordion">
          {columns.map((col, idx) => {
            const colFields = col.fields || {};
            const isOpen = openAccordionIdx === idx;
            const hasCta = Boolean(colFields.CTAURL?.value?.href || colFields.CTAURL?.value?.text || isEditing);

            return (
              <div key={col.id || col.name || idx} className="comparison-accordion-item">
                <button
                  type="button"
                  className="comparison-accordion-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenAccordionIdx(isOpen ? null : idx)}
                >
                  <span>{colFields.Title?.value || `Programme ${idx + 1}`}</span>
                  <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <div className="comparison-accordion-panel">
                    {(colFields.Description?.value || isEditing) && (
                      <div className="comparison-col-desc">
                        <ContentSdkRichText field={colFields.Description} />
                      </div>
                    )}
                    {(colFields.Row1Label?.value || colFields.Row1Value?.value || isEditing) && (
                      <div className="comparison-col-metric">
                        <div className="comparison-metric-label">
                          <ContentSdkText field={colFields.Row1Label} />
                        </div>
                        <div className="comparison-metric-value">
                          <ContentSdkRichText field={colFields.Row1Value} />
                        </div>
                      </div>
                    )}
                    {(colFields.Row2Label?.value || colFields.Row2Value?.value || isEditing) && (
                      <div className="comparison-col-metric">
                        <div className="comparison-metric-label">
                          <ContentSdkText field={colFields.Row2Label} />
                        </div>
                        <div className="comparison-metric-value">
                          <ContentSdkRichText field={colFields.Row2Value} />
                        </div>
                      </div>
                    )}
                    {hasCta && colFields.CTAURL && (
                      <div className="comparison-col-footer">
                        <ContentSdkLink field={colFields.CTAURL} className="comparison-col-cta" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </SiteThemeWrapper>
  );
};
