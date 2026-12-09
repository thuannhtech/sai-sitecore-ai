import React, { JSX } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  NextImage as ContentSdkImage,
  Link as ContentSdkLink,
  RichText as ContentSdkRichText,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

interface DroplinkItem {
  id?: string;
  url?: string;
  name?: string;
  displayName?: string;
  fields?: Record<string, Field<string> | unknown>;
  value?: string;
}

export interface BrotherPromoFields {
  Title?: Field<string>;
  Description?: Field<string>;
  Body?: Field<string>;
  'Desktop Image'?: ImageField;
  'Mobile Image'?: ImageField;
  Icon?: Field<string>;
  'CTA 1 Label'?: Field<string>;
  'CTA 1 URL'?: LinkField;
  'CTA 1 Background Color'?: Field<string>;
  'CTA 1 Text Color'?: Field<string>;
  'CTA 2 Label'?: Field<string>;
  'CTA 2 URL'?: LinkField;
  'CTA 2 Background Color'?: Field<string>;
  'CTA 2 Text Color'?: Field<string>;
  'Background Color'?: Field<string>;
  'Text Color'?: Field<string>;
  'Image Alignment'?: DroplinkItem | Field<string> | null;
  // Inherited SXA Promo base fields
  PromoIcon?: ImageField;
  PromoIcon2?: ImageField;
  PromoText?: Field<string>;
  PromoText2?: Field<string>;
  PromoText3?: Field<string>;
  PromoLink?: LinkField;
  [key: string]: unknown;
}

export type FeaturePromoProps = ComponentProps & {
  fields?: BrotherPromoFields;
};

const hasMediaSrc = (image?: ImageField): boolean => Boolean(image?.value?.src);

const resolveAlignment = (
  alignment?: DroplinkItem | Field<string> | null
): 'left' | 'right' | null => {
  if (!alignment) return null;
  const item = alignment as DroplinkItem;
  const candidate =
    item.name ||
    item.displayName ||
    (item.fields?.Value as Field<string> | undefined)?.value ||
    (alignment as { value?: string }).value ||
    '';
  const normalized = candidate.toLowerCase().trim();
  if (normalized === 'right' || normalized.endsWith('right')) return 'right';
  if (normalized === 'left' || normalized.endsWith('left')) return 'left';
  return null;
};

interface CtaButtonProps {
  label?: Field<string>;
  url?: LinkField;
  bgColor?: Field<string>;
  textColor?: Field<string>;
  variant?: 'primary' | 'secondary';
  isEditing?: boolean;
}

const PromoCtaButton = ({
  label,
  url,
  bgColor,
  textColor,
  variant = 'primary',
  isEditing = false,
}: CtaButtonProps): JSX.Element | null => {
  const href = url?.value?.href;
  const hasLabel = Boolean(label?.value) || Boolean(url?.value?.text);

  if (!isEditing && !href && !hasLabel) {
    return null;
  }

  const defaultClass =
    variant === 'primary'
      ? 'bg-[#1965e1] text-white'
      : 'border border-[#1965e1] text-[#1965e1] bg-white';

  const customStyle: React.CSSProperties = {
    ...(bgColor?.value ? { backgroundColor: bgColor.value } : {}),
    ...(textColor?.value ? { color: textColor.value } : {}),
  };

  if (href || isEditing) {
    return (
      <ContentSdkLink
        field={url ?? { value: { href: '' } }}
        className={`promo-btn inline-flex items-center justify-center rounded-full px-8 py-2.5 min-w-[180px] text-sm md:text-base font-bold transition-opacity hover:opacity-90 ${defaultClass}`}
        style={customStyle}
      >
        {label?.value ? <ContentSdkText field={label} /> : undefined}
      </ContentSdkLink>
    );
  }

  return (
    <span
      className={`promo-btn inline-flex items-center justify-center rounded-full px-8 py-2.5 min-w-[180px] text-sm md:text-base font-bold ${defaultClass}`}
      style={customStyle}
    >
      <ContentSdkText field={label} />
    </span>
  );
};

const PromoMedia = ({
  desktopImage,
  mobileImage,
  isEditing,
  imageClassName,
}: {
  desktopImage?: ImageField;
  mobileImage?: ImageField;
  isEditing: boolean;
  imageClassName: string;
}): JSX.Element | null => {
  const hasDesktop = hasMediaSrc(desktopImage) || isEditing;
  const hasMobile = hasMediaSrc(mobileImage);

  if (!hasDesktop && !hasMobile) return null;

  return (
    <>
      {hasDesktop && desktopImage && (
        <div className={hasMobile ? 'hidden md:block w-full h-full' : 'block w-full h-full'}>
          <ContentSdkImage field={desktopImage} className={imageClassName} />
        </div>
      )}
      {hasMobile && mobileImage && (
        <div className={hasDesktop ? 'block md:hidden w-full h-full' : 'block w-full h-full'}>
          <ContentSdkImage field={mobileImage} className={imageClassName} />
        </div>
      )}
    </>
  );
};

export const Default = (props: FeaturePromoProps): JSX.Element => {
  const { fields, params, rendering, page } = props;

  const styles = `${params?.GridParameters || ''} ${params?.styles || ''}`.trim();
  const id = params?.RenderingIdentifier || undefined;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) {
    return (
      <section className={`component feature-promo brother-promo h-full ${styles}`.trim()} id={id}>
        <div className="component-content py-8 text-center text-gray-400">
          {isEditing ? 'FeaturePromo: No datasource assigned' : ''}
        </div>
      </section>
    );
  }

  const desktopImage = hasMediaSrc(fields['Desktop Image'])
    ? fields['Desktop Image']
    : fields.PromoIcon;
  const mobileImage = hasMediaSrc(fields['Mobile Image'])
    ? fields['Mobile Image']
    : fields.PromoIcon2;

  const descriptionField =
    fields.Description?.value || !fields.PromoText?.value
      ? fields.Description
      : fields.PromoText;
  const cta1Url =
    fields['CTA 1 URL']?.value?.href || !fields.PromoLink?.value?.href
      ? fields['CTA 1 URL']
      : fields.PromoLink;

  const alignment = resolveAlignment(fields['Image Alignment']);
  const isHorizontal =
    alignment !== null || styles.includes('brother-promo-flex-display-variant');

  const bgColor = fields['Background Color']?.value;
  const textColor = fields['Text Color']?.value;

  // Horizontal layout (when Image Alignment is explicitly 'left' or 'right')
  if (isHorizontal) {
    return (
      <section
        className={`component feature-promo brother-promo py-8 px-4 ${styles}`.trim()}
        id={id}
      >
        <div className="component-content max-w-6xl mx-auto">
          <div
            className={`brother-promo-container rounded-[15px] overflow-hidden flex flex-col md:flex-row items-center gap-8 p-6 md:p-10 ${alignment === 'right' ? 'md:flex-row-reverse img-align-right' : 'img-align-left'
              }`}
            style={{
              backgroundColor: bgColor || '#f6f6f6',
              ...(textColor ? { color: textColor } : {}),
            }}
          >
            <div className="brother-promo-img w-full md:w-1/2 shrink-0">
              <PromoMedia
                desktopImage={desktopImage}
                mobileImage={mobileImage}
                isEditing={isEditing}
                imageClassName="w-full h-auto rounded-xl object-cover"
              />
            </div>

            <div className="brother-promo-text-container flex-1 flex flex-col gap-4 text-left">
              {fields.Icon?.value && (
                <div className="field-promoicon text-2xl">
                  <i className={fields.Icon.value} aria-hidden="true" />
                </div>
              )}

              {(fields.Title?.value || isEditing) && (
                <h2 className="promo-title text-2xl md:text-3xl font-bold leading-tight">
                  <ContentSdkText field={fields.Title} />
                </h2>
              )}

              {(descriptionField?.value || isEditing) && (
                <div className="promo-rich-text field-promodesc text-base md:text-lg leading-relaxed">
                  <ContentSdkRichText field={descriptionField} />
                </div>
              )}

              {fields.Body?.value && (
                <div className="promo-rich-text promo-body text-sm md:text-base leading-relaxed">
                  <ContentSdkRichText field={fields.Body} />
                </div>
              )}

              <div className="promo-buttons flex flex-wrap gap-3 mt-2">
                <PromoCtaButton
                  label={fields['CTA 1 Label']}
                  url={cta1Url}
                  bgColor={fields['CTA 1 Background Color']}
                  textColor={fields['CTA 1 Text Color']}
                  variant="primary"
                  isEditing={isEditing}
                />
                <PromoCtaButton
                  label={fields['CTA 2 Label']}
                  url={fields['CTA 2 URL']}
                  bgColor={fields['CTA 2 Background Color']}
                  textColor={fields['CTA 2 Text Color']}
                  variant="secondary"
                  isEditing={isEditing}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Vertical card layout (matches CSR Activities / promo-2-block style)
  return (
    <section
      className={`component feature-promo brother-promo promo-2-block h-full pb-6 md:pb-0 ${styles}`.trim()}
      id={id}
    >
      <div
        className="component-content brother-promo-2-block h-full flex flex-col rounded-[15px] overflow-hidden shadow-sm border border-gray-100"
        style={{
          backgroundColor: bgColor || '#ffffff',
          ...(textColor ? { color: textColor } : {}),
        }}
      >
        <div className="brother-promo-img w-full overflow-hidden">
          <PromoMedia
            desktopImage={desktopImage}
            mobileImage={mobileImage}
            isEditing={isEditing}
            imageClassName="w-full aspect-[3/2] object-cover"
          />
        </div>

        <div className="brother-promo-text-container flex-1 flex flex-col items-center text-center px-6 pt-6 pb-7 gap-4">
          {fields.Icon?.value && (
            <div className="field-promoicon text-2xl">
              <i className={fields.Icon.value} aria-hidden="true" />
            </div>
          )}

          {(fields.Title?.value || isEditing) && (
            <h3 className="promo-title text-lg md:text-xl font-bold text-[#212121] leading-snug">
              <ContentSdkText field={fields.Title} />
            </h3>
          )}

          {(descriptionField?.value || isEditing) && (
            <div className="promo-rich-text field-promodesc text-sm md:text-base text-[#4a4a4a] leading-relaxed">
              <ContentSdkRichText field={descriptionField} />
            </div>
          )}

          {fields.Body?.value && (
            <div className="promo-rich-text promo-body text-sm md:text-base text-[#4a4a4a] leading-relaxed">
              <ContentSdkRichText field={fields.Body} />
            </div>
          )}

          <div className="promo-buttons mt-auto pt-3 w-full flex flex-wrap items-center justify-center gap-3">
            <PromoCtaButton
              label={fields['CTA 1 Label']}
              url={cta1Url}
              bgColor={fields['CTA 1 Background Color']}
              textColor={fields['CTA 1 Text Color']}
              variant="primary"
              isEditing={isEditing}
            />
            <PromoCtaButton
              label={fields['CTA 2 Label']}
              url={fields['CTA 2 URL']}
              bgColor={fields['CTA 2 Background Color']}
              textColor={fields['CTA 2 Text Color']}
              variant="secondary"
              isEditing={isEditing}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export const Promo2Block = Default;

export default Default;
