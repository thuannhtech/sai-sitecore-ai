'use client';

import React, { JSX } from 'react';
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
import './CommonCoIncubation.css';

export interface CoIncubationPartnerFields {
  Title?: Field<string>;
  Icon?: ImageField;
  Image?: ImageField;
  CTAURL?: LinkField;
}

export interface CoIncubationPartnerNode {
  id?: string;
  name?: string;
  fields?: CoIncubationPartnerFields;
}

export interface CommonCoIncubationFields {
  Title?: Field<string>;
  TitleTag?: Field<string>;
  Description?: RichTextField;
  PartnersTitle?: Field<string>;
  Partners?: CoIncubationPartnerNode[] | Field<string>;
  children?: CoIncubationPartnerNode[];
  HTMLID?: Field<string>;
  [key: string]: unknown;
}

export type CommonCoIncubationProps = ComponentProps & {
  fields?: CommonCoIncubationFields;
  isPageEditing?: boolean;
};

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4';

const resolveHeadingTag = (field?: Field<string>, fallback: HeadingTag = 'h2'): HeadingTag => {
  const raw = field?.value?.trim().toLowerCase();
  return raw === 'h1' || raw === 'h2' || raw === 'h3' || raw === 'h4' ? raw : fallback;
};

const resolvePartners = (fields: CommonCoIncubationFields): CoIncubationPartnerNode[] => {
  const fromTreelist = Array.isArray(fields.Partners) ? fields.Partners : [];
  const fromChildren = Array.isArray(fields.children) ? fields.children : [];
  return fromTreelist.length > 0 ? fromTreelist : fromChildren;
};

export const Default = (props: CommonCoIncubationProps): JSX.Element => {
  const { fields, params, page, isPageEditing } = props;
  const isEditing = isPageEditing ?? page?.mode?.isEditing ?? false;

  if (!fields) {
    if (!isEditing) return <></>;
    return (
      <SiteThemeWrapper
        siteName={page?.siteName}
        className={`common-co-incubation ${params?.styles || ''}`.trim()}
      >
        <div className="p-6 border border-dashed border-neutral-500 text-neutral-300 text-sm">
          CommonCoIncubation: Please assign a datasource item.
        </div>
      </SiteThemeWrapper>
    );
  }

  const partners = resolvePartners(fields);
  const titleTag = resolveHeadingTag(fields.TitleTag, 'h2');
  const htmlId = fields.HTMLID?.value || params?.RenderingIdentifier || undefined;

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-co-incubation ${params?.styles || ''}`.trim()}
      id={htmlId}
    >
      <section className="coincu-section" aria-label={fields.Title?.value || 'Co-Incubation Programmes'}>
        <div className="coincu-inner">
          <div className="coincu-content">
            {(fields.Title?.value || isEditing) && (
              <ContentSdkText field={fields.Title} tag={titleTag} className="coincu-title" />
            )}
            {(fields.Description?.value || isEditing) && (
              <div className="coincu-desc">
                <ContentSdkRichText field={fields.Description} />
              </div>
            )}
          </div>

          <div className="coincu-partners-col">
            {(fields.PartnersTitle?.value || isEditing) && (
              <ContentSdkText field={fields.PartnersTitle} tag="div" className="coincu-subtitle" />
            )}
            <div className="coincu-grid">
              {partners.map((partner, idx) => {
                const pf = partner.fields || {};
                const imgField = pf.Icon?.value?.src ? pf.Icon : pf.Image;
                const imgSrc = imgField?.value?.src;
                const label = pf.Title?.value || '';
                const altText =
                  (typeof imgField?.value?.alt === 'string' && imgField.value.alt) ||
                  label ||
                  'Co-Incubation Partner';
                const cta = pf.CTAURL;
                const hasLink = Boolean(cta?.value?.href);

                const body = (
                  <>
                    <div className="coincu-logo-circle">
                      {imgSrc && <img src={imgSrc} alt={altText} loading="lazy" />}
                    </div>
                    {label && <div className="coincu-card-name">{label}</div>}
                  </>
                );

                return hasLink && cta ? (
                  <ContentSdkLink key={partner.id || partner.name || idx} field={cta} className="coincu-card">
                    {body}
                  </ContentSdkLink>
                ) : (
                  <div key={partner.id || partner.name || idx} className="coincu-card">
                    {body}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </SiteThemeWrapper>
  );
};
