'use client';

import React, { JSX, useState } from 'react';
import {
  Field,
  RichText as ContentSdkRichText,
  RichTextField,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { SiteThemeWrapper } from '../../../theme/SiteThemeWrapper';
import './CommonAccordion.css';

export interface AccordionItemData {
  id?: string;
  fields?: {
    Title?: Field<string>;
    Description?: RichTextField;
  };
}

export interface CommonAccordionFields {
  Title?: Field<string>;
  ItemsDefault?: Field<string>;
  ItemsMore?: Field<string>;
  MoreInfo?: Field<string>;
  FAQsItems?: AccordionItemData[];
  Items?: AccordionItemData[];
  children?: AccordionItemData[];
  HTMLID?: Field<string>;
  [key: string]: unknown;
}

export type CommonAccordionProps = ComponentProps & {
  fields?: CommonAccordionFields;
};

const parsePositiveInt = (raw?: string, fallback = 5): number => {
  const parsed = Number.parseInt(raw || '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const resolveAccordionItems = (fields: CommonAccordionFields): AccordionItemData[] => {
  if (Array.isArray(fields.FAQsItems) && fields.FAQsItems.length > 0) return fields.FAQsItems;
  if (Array.isArray(fields.Items) && fields.Items.length > 0) return fields.Items;
  if (Array.isArray(fields.children) && fields.children.length > 0) return fields.children;
  return [];
};

const EmptyDatasourceFallback = ({
  page,
  params,
  isEditing,
}: {
  page: CommonAccordionProps['page'];
  params: CommonAccordionProps['params'];
  isEditing: boolean;
}): JSX.Element => {
  if (!isEditing) return <></>;
  return (
    <SiteThemeWrapper siteName={page?.siteName} className={`common-accordion ${params?.styles || ''}`}>
      <div className="p-6 border border-dashed border-[var(--common-color-border)] rounded-[var(--common-radius-card-sm)] text-[var(--common-color-text-muted)] text-sm">
        CommonAccordion: Please assign a datasource item.
      </div>
    </SiteThemeWrapper>
  );
};

const AccordionList = ({
  items,
  openIndices,
  onToggle,
}: {
  items: AccordionItemData[];
  openIndices: Set<number>;
  onToggle: (index: number) => void;
}): JSX.Element => (
  <div className="space-y-6">
    {items.map((item, idx) => {
      const isOpen = openIndices.has(idx);
      const titleField = item.fields?.Title;
      const descField = item.fields?.Description;

      return (
        <div key={item.id || idx} className="rounded-[12px]">
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => onToggle(idx)}
            className={`w-full flex items-center justify-between gap-6 p-6 text-left font-bold text-[18px] leading-6 text-[var(--common-color-title)] rounded-[12px] transition-colors cursor-pointer border-0 ${isOpen
              ? 'bg-[#DDDDDD]'
              : 'bg-[var(--common-color-surface-alt)] hover:bg-[var(--common-color-surface)]'
              }`}
          >
            <ContentSdkText field={titleField} />
            <span
              aria-hidden="true"
              className={`shrink-0 text-xl leading-none transition-transform duration-200 ${isOpen ? 'rotate-180' : ''
                }`}
            >
              ▾
            </span>
          </button>
          {isOpen && (
            <div className="mt-2 p-8 rounded-[15px] bg-[var(--common-color-surface-alt)] text-base leading-[1.375] text-[var(--common-color-text)]">
              <ContentSdkRichText field={descField} />
            </div>
          )}
        </div>
      );
    })}
  </div>
);

export const Standard = (props: CommonAccordionProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const allItems = fields ? resolveAccordionItems(fields) : [];
  const initialCount = parsePositiveInt(fields?.ItemsDefault?.value, allItems.length || 5);
  const stepCount = parsePositiveInt(fields?.ItemsMore?.value, 5);

  const [visibleCount, setVisibleCount] = useState<number>(initialCount);
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set());

  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const visibleItems = isEditing ? allItems : allItems.slice(0, visibleCount);
  const hasMore = !isEditing && visibleCount < allItems.length;

  const toggleIndex = (idx: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-accordion w-full py-8 px-4 ${params?.styles || ''}`}
      id={fields.HTMLID?.value || params?.RenderingIdentifier}
    >
      {(fields.Title?.value || isEditing) && (
        <ContentSdkText
          field={fields.Title}
          tag="h2"
          className="text-[32px] leading-[1.25] font-bold text-[var(--common-color-title)] text-center mt-10 mb-6 block"
        />
      )}

      {visibleItems.length > 0 ? (
        <AccordionList items={visibleItems} openIndices={openIndices} onToggle={toggleIndex} />
      ) : (
        isEditing && (
          <div className="p-4 text-sm text-[var(--common-color-text-muted)] border border-dashed border-[var(--common-color-border)] rounded">
            No accordion items found. Add child items or assign FAQsItems.
          </div>
        )
      )}

      {(hasMore || isEditing) && (fields.MoreInfo?.value || isEditing) && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + stepCount)}
            className="inline-flex items-center justify-center font-bold rounded-[var(--common-radius-button)] px-8 py-2.5 text-sm md:text-base bg-[var(--common-color-primary)] text-[var(--common-color-primary-fg)] hover:bg-[var(--common-color-primary-hover)] transition-colors cursor-pointer border-0"
          >
            <ContentSdkText field={fields.MoreInfo} />
          </button>
        </div>
      )}
    </SiteThemeWrapper>
  );
};

export const SiteMap = (props: CommonAccordionProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const allItems = fields ? resolveAccordionItems(fields) : [];
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set());

  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const toggleIndex = (idx: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const expandAll = () => setOpenIndices(new Set(allItems.map((_, idx) => idx)));
  const collapseAll = () => setOpenIndices(new Set());

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-accordion common-accordion--sitemap w-full py-8 px-4 ${params?.styles || ''}`}
      id={fields.HTMLID?.value || params?.RenderingIdentifier}
    >
      {(fields.Title?.value || isEditing) && (
        <ContentSdkText
          field={fields.Title}
          tag="h1"
          className="text-3xl md:text-4xl font-bold text-[var(--common-color-title)] mb-4 block"
        />
      )}

      <div className="flex flex-wrap gap-3 mb-6">
        <button
          type="button"
          onClick={expandAll}
          className="inline-flex items-center justify-center font-semibold rounded-[var(--common-radius-button)] px-5 py-2 text-sm border border-[var(--common-color-primary)] text-[var(--common-color-primary)] bg-transparent hover:bg-[var(--common-color-surface)] cursor-pointer"
        >
          Expand All
        </button>
        <button
          type="button"
          onClick={collapseAll}
          className="inline-flex items-center justify-center font-semibold rounded-[var(--common-radius-button)] px-5 py-2 text-sm bg-[var(--common-color-primary)] text-[var(--common-color-primary-fg)] hover:bg-[var(--common-color-primary-hover)] cursor-pointer border-0"
        >
          Collapse All
        </button>
      </div>

      <AccordionList items={allItems} openIndices={openIndices} onToggle={toggleIndex} />
    </SiteThemeWrapper>
  );
};

export const Default = (props: CommonAccordionProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const sxaStyles = params?.styles || '';
  if (sxaStyles.includes('site-map')) return <SiteMap {...props} />;

  return <Standard {...props} />;
};

/**
 * HKSTP Variant: Dark Tab Bar + FAQ Accordion (Q1 expanded by default)
 */
export const HkstpFaqAccordion = (props: CommonAccordionProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const allItems = fields ? resolveAccordionItems(fields) : [];
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const tabLabel = fields.MoreInfo?.value || 'HKSTP INCUBATION PROGRAMME';

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-accordion common-accordion--hkstp-faq ${params?.styles || ''}`.trim()}
      id={fields.HTMLID?.value || params?.RenderingIdentifier}
    >
      <div className="hkstp-faq-inner">
        {(fields.Title?.value || isEditing) && (
          <ContentSdkText field={fields.Title} tag="h3" className="hkstp-faq-heading" />
        )}
        <div className="hkstp-faq-tab-bar">
          <span className="hkstp-faq-tab">{tabLabel}</span>
        </div>
        <div className="hkstp-faq-list">
          {allItems.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.id || idx} className="hkstp-faq-item">
                <button
                  type="button"
                  className="hkstp-faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                >
                  <ContentSdkText field={item.fields?.Title} tag="h5" />
                  <span className="hkstp-faq-toggle" aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && item.fields?.Description && (
                  <div className="hkstp-faq-answer">
                    <ContentSdkRichText field={item.fields.Description} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};
