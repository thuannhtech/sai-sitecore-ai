'use client';

import React, { JSX, useEffect, useRef, useState } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  Link as ContentSdkLink,
  RichText as ContentSdkRichText,
  RichTextField,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { SiteThemeWrapper } from '../../../theme/SiteThemeWrapper';
import './CommonEcosystem.css';

export interface EcosystemCardFields {
  Title?: Field<string>;
  Description?: RichTextField;
  'Desktop Image'?: ImageField;
  DesktopImage?: ImageField;
  'CTA 1 URL'?: LinkField;
  CTA1URL?: LinkField;
}

export interface EcosystemCardNode {
  id?: string;
  name?: string;
  fields?: EcosystemCardFields;
}

export interface CommonEcosystemFields {
  Title?: Field<string>;
  TitleTag?: Field<string>;
  Description?: RichTextField;
  Items?: EcosystemCardNode[] | Field<string>;
  children?: EcosystemCardNode[];
  HTMLID?: Field<string>;
  [key: string]: unknown;
}

export type CommonEcosystemProps = ComponentProps & {
  fields?: CommonEcosystemFields;
  isPageEditing?: boolean;
};

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4';

const resolveHeadingTag = (field?: Field<string>, fallback: HeadingTag = 'h2'): HeadingTag => {
  const raw = field?.value?.trim().toLowerCase();
  return raw === 'h1' || raw === 'h2' || raw === 'h3' || raw === 'h4' ? raw : fallback;
};

const resolveItems = (fields: CommonEcosystemFields): EcosystemCardNode[] => {
  const fromTreelist = Array.isArray(fields.Items) ? fields.Items : [];
  const fromChildren = Array.isArray(fields.children) ? fields.children : [];
  return fromTreelist.length > 0 ? fromTreelist : fromChildren;
};

export const Default = (props: CommonEcosystemProps): JSX.Element => {
  const { fields, params, page, isPageEditing } = props;
  const isEditing = isPageEditing ?? page?.mode?.isEditing ?? false;
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  const items = fields ? resolveItems(fields) : [];

  useEffect(() => {
    if (items.length === 0) return;
    const onScroll = () => {
      const targetY = window.innerHeight * 0.35;
      let bestIdx = 0;
      let bestDist = Infinity;
      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      setActiveIdx(bestIdx);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [items.length]);

  if (!fields) {
    if (!isEditing) return <></>;
    return (
      <SiteThemeWrapper
        siteName={page?.siteName}
        className={`common-ecosystem ${params?.styles || ''}`.trim()}
      >
        <div className="p-6 border border-dashed border-neutral-300 text-neutral-500 text-sm">
          CommonEcosystem: Please assign a datasource item.
        </div>
      </SiteThemeWrapper>
    );
  }

  const titleTag = resolveHeadingTag(fields.TitleTag, 'h2');
  const htmlId = fields.HTMLID?.value || params?.RenderingIdentifier || undefined;

  const scrollToCard = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-ecosystem ${params?.styles || ''}`.trim()}
      id={htmlId}
    >
      <section className="eco-section" aria-label={fields.Title?.value || 'Our Ecosystem'}>
        <div className="eco-grid">
          <aside className="eco-sidebar">
            {(fields.Title?.value || isEditing) && (
              <ContentSdkText field={fields.Title} tag={titleTag} className="eco-sidebar-title" />
            )}
            {(fields.Description?.value || isEditing) && (
              <div className="eco-sidebar-desc">
                <ContentSdkRichText field={fields.Description} />
              </div>
            )}
            <div className="eco-steps">
              {items.map((item, idx) => {
                const label = item.fields?.Title?.value || item.name || `Stage ${idx + 1}`;
                const cardId = `eco-card-${idx}`;
                return (
                  <button
                    key={item.id || item.name || idx}
                    type="button"
                    className={`eco-step-btn${activeIdx === idx ? ' is-active' : ''}`}
                    onClick={() => {
                      setActiveIdx(idx);
                      scrollToCard(cardId);
                    }}
                  >
                    <span className="eco-step-dot" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="eco-list">
            {items.map((item, idx) => {
              const cf = item.fields || {};
              const imgField = cf['Desktop Image']?.value?.src ? cf['Desktop Image'] : cf.DesktopImage;
              const imgSrc = imgField?.value?.src;
              const altText =
                (typeof imgField?.value?.alt === 'string' && imgField.value.alt) ||
                cf.Title?.value ||
                'Ecosystem image';
              const cta = cf['CTA 1 URL'] || cf.CTA1URL;
              const hasCta = Boolean(cta?.value?.href || (isEditing && cta?.value?.text));

              return (
                <article
                  key={item.id || item.name || idx}
                  id={`eco-card-${idx}`}
                  data-eco-idx={idx}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className="eco-card"
                >
                  <div className="eco-card-text">
                    {(cf.Title?.value || isEditing) && (
                      <ContentSdkText field={cf.Title} tag="h3" className="eco-card-title" />
                    )}
                    {(cf.Description?.value || isEditing) && (
                      <div className="eco-card-desc">
                        <ContentSdkRichText field={cf.Description} />
                      </div>
                    )}
                    {hasCta && cta && <ContentSdkLink field={cta} className="eco-card-cta" />}
                  </div>
                  {imgSrc && (
                    <div className="eco-card-visual">
                      <img src={imgSrc} alt={altText} loading="lazy" />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </SiteThemeWrapper>
  );
};
