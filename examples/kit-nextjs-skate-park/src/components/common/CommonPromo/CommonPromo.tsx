import React, { JSX } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  NextImage as ContentSdkImage,
  Link as ContentSdkLink,
  RichText as ContentSdkRichText,
  RichTextField,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { SiteThemeWrapper } from '../../../theme/SiteThemeWrapper';
import { getImageDimensions } from '../../../theme/image-utils';
import './CommonPromo.css';

interface DroplinkItem {
  id?: string;
  url?: string;
  name?: string;
  displayName?: string;
  fields?: Record<string, Field<string> | unknown>;
  value?: string;
}

export interface CommonPromoFields {
  // Scriban & XP Brother Promo fields
  Title?: Field<string>;
  PromoTitle?: Field<string>;
  TitleTag?: Field<string>;
  Description?: RichTextField;
  Body?: RichTextField;
  PromoText?: RichTextField;
  'Desktop Image'?: ImageField;
  'Mobile Image'?: ImageField;
  Image?: ImageField;
  'Image 1'?: ImageField;
  'Image 2'?: ImageField;
  PromoIcon?: ImageField;
  PromoIcon2?: ImageField;
  // Dual CTAs (from FrontEnd/-/scriban/Brother Promo) + single CTA fallback
  'CTA 1 URL'?: LinkField;
  'CTA 1 Background Color'?: Field<string>;
  'CTA 1 Text Color'?: Field<string>;
  'CTA 2 URL'?: LinkField;
  'CTA 2 Background Color'?: Field<string>;
  'CTA 2 Text Color'?: Field<string>;
  'CTA Label'?: Field<string>;
  'CTA URL'?: LinkField;
  PromoLink?: LinkField;
  'CTA Background Color'?: Field<string>;
  'CTA Text Color'?: Field<string>;
  // Layout & theme overrides
  BackgroundColor?: Field<string>;
  'Background Color'?: Field<string>;
  TextColor?: Field<string>;
  'Text Color'?: Field<string>;
  ImageAlignment?: DroplinkItem | Field<string> | null;
  'Image Alignment'?: DroplinkItem | Field<string> | null;
  HTMLID?: Field<string>;
  Icon?: Field<string>;
  [key: string]: unknown;
}

export type CommonPromoProps = ComponentProps & {
  fields?: CommonPromoFields;
};

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

const VALID_HEADING_TAGS = new Set<HeadingTag>(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

const hasMediaSrc = (image?: ImageField): boolean => Boolean(image?.value?.src);

const pickTextField = (...candidates: Array<Field<string> | undefined>): Field<string> | undefined =>
  candidates.find((f) => Boolean(f?.value)) ?? candidates.find(Boolean);

const pickRichTextField = (
  ...candidates: Array<RichTextField | undefined>
): RichTextField | undefined =>
  candidates.find((f) => Boolean(f?.value)) ?? candidates.find(Boolean);

const pickImageField = (...candidates: Array<ImageField | undefined>): ImageField | undefined =>
  candidates.find((f) => hasMediaSrc(f)) ?? candidates.find(Boolean);

const pickLinkField = (...candidates: Array<LinkField | undefined>): LinkField | undefined =>
  candidates.find((f) => Boolean(f?.value?.href)) ?? candidates.find(Boolean);

const resolveHeadingTag = (tagField?: Field<string>, fallback: HeadingTag = 'h3'): HeadingTag => {
  const raw = tagField?.value?.toLowerCase().trim() as HeadingTag | undefined;
  return raw && VALID_HEADING_TAGS.has(raw) ? raw : fallback;
};

const resolveAlignment = (alignment?: DroplinkItem | Field<string> | null): 'left' | 'right' => {
  if (!alignment) return 'left';
  const item = alignment as DroplinkItem;
  const candidate =
    item.name ||
    item.displayName ||
    (item.fields?.Value as Field<string> | undefined)?.value ||
    (alignment as { value?: string }).value ||
    '';
  return candidate.toLowerCase().trim().endsWith('right') ? 'right' : 'left';
};

interface CtaConfig {
  url?: LinkField;
  label?: Field<string>;
  bgColor?: string;
  textColor?: string;
}

interface NormalizedPromoData {
  title?: Field<string>;
  titleTag: HeadingTag;
  description?: RichTextField;
  desktopImage?: ImageField;
  mobileImage?: ImageField;
  ctas: CtaConfig[];
  bgColor?: string;
  textColor?: string;
  alignment: 'left' | 'right';
  htmlId?: string;
  iconClass?: string;
}

const normalizeFields = (
  fields: CommonPromoFields,
  defaultHeadingTag: HeadingTag = 'h3'
): NormalizedPromoData => {
  const cta1Url = pickLinkField(fields['CTA 1 URL'], fields['CTA URL'], fields.PromoLink);
  const cta2Url = fields['CTA 2 URL'];

  const ctas: CtaConfig[] = [
    {
      url: cta1Url,
      label: fields['CTA Label'],
      bgColor: fields['CTA 1 Background Color']?.value || fields['CTA Background Color']?.value,
      textColor: fields['CTA 1 Text Color']?.value || fields['CTA Text Color']?.value,
    },
    ...(cta2Url?.value?.href
      ? [
          {
            url: cta2Url,
            bgColor: fields['CTA 2 Background Color']?.value,
            textColor: fields['CTA 2 Text Color']?.value,
          },
        ]
      : []),
  ];

  return {
    title: pickTextField(fields.Title, fields.PromoTitle),
    titleTag: resolveHeadingTag(fields.TitleTag, defaultHeadingTag),
    description: pickRichTextField(fields.Description, fields.Body, fields.PromoText),
    desktopImage: pickImageField(
      fields['Desktop Image'],
      fields['Image 1'],
      fields.Image,
      fields.PromoIcon
    ),
    mobileImage: pickImageField(fields['Mobile Image'], fields['Image 2'], fields.PromoIcon2),
    ctas,
    bgColor: fields.BackgroundColor?.value || fields['Background Color']?.value || undefined,
    textColor: fields.TextColor?.value || fields['Text Color']?.value || undefined,
    alignment: resolveAlignment(fields.ImageAlignment ?? fields['Image Alignment']),
    htmlId: fields.HTMLID?.value || undefined,
    iconClass: fields.Icon?.value || undefined,
  };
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
  const showDesktop = hasMediaSrc(desktopImage) || isEditing;
  const showMobile = hasMediaSrc(mobileImage);

  if (!showDesktop && !showMobile) return null;

  return (
    <>
      {showDesktop && desktopImage && (
        <div className={showMobile ? 'hidden sm:block w-full h-full' : 'block w-full h-full'}>
          <ContentSdkImage
            field={desktopImage}
            className={imageClassName}
            {...getImageDimensions(desktopImage)}
          />
        </div>
      )}
      {showMobile && mobileImage && (
        <div className={showDesktop ? 'block sm:hidden w-full h-full' : 'block w-full h-full'}>
          <ContentSdkImage
            field={mobileImage}
            className={imageClassName}
            {...getImageDimensions(mobileImage, 640, 640)}
          />
        </div>
      )}
    </>
  );
};

const PromoCtaButtons = ({
  ctas,
  isEditing,
  wrapperClassName = 'flex flex-wrap gap-3 mt-2',
  buttonClassName = '',
}: {
  ctas: CtaConfig[];
  isEditing: boolean;
  wrapperClassName?: string;
  buttonClassName?: string;
}): JSX.Element | null => {
  const visibleCtas = ctas.filter(
    (c) => isEditing || Boolean(c.url?.value?.href) || Boolean(c.label?.value) || Boolean(c.url?.value?.text)
  );
  if (visibleCtas.length === 0) return null;

  const baseClasses =
    'inline-flex items-center justify-center font-bold transition-colors ' +
    'rounded-[var(--common-radius-button)] px-8 py-2.5 min-w-[180px] text-sm md:text-base ' +
    'bg-[var(--common-color-primary)] hover:bg-[var(--common-color-primary-hover)] text-[var(--common-color-primary-fg)]';

  return (
    <div className={wrapperClassName}>
      {visibleCtas.map((cta, index) => {
        const customStyle: React.CSSProperties = {
          ...(cta.bgColor ? { backgroundColor: cta.bgColor } : {}),
          ...(cta.textColor ? { color: cta.textColor } : {}),
        };
        const href = cta.url?.value?.href;

        if (href || isEditing) {
          return (
            <ContentSdkLink
              key={index}
              field={cta.url ?? { value: { href: '' } }}
              className={`${baseClasses} ${buttonClassName}`.trim()}
              style={customStyle}
            >
              {cta.label?.value ? <ContentSdkText field={cta.label} /> : undefined}
            </ContentSdkLink>
          );
        }

        return (
          <span key={index} className={`${baseClasses} ${buttonClassName}`.trim()} style={customStyle}>
            <ContentSdkText field={cta.label} />
          </span>
        );
      })}
    </div>
  );
};

const PromoTextContent = ({
  data,
  isEditing,
  titleClassName = 'text-2xl md:text-3xl font-bold text-[var(--common-color-title)]',
  descClassName = 'text-base leading-6 text-[var(--common-color-text)]',
  ctaWrapperClassName = 'flex flex-wrap gap-3 mt-2',
  ctaClassName = '',
}: {
  data: NormalizedPromoData;
  isEditing: boolean;
  titleClassName?: string;
  descClassName?: string;
  ctaWrapperClassName?: string;
  ctaClassName?: string;
}): JSX.Element => (
  <>
    {data.iconClass && (
      <div className="text-2xl">
        <i className={data.iconClass} aria-hidden="true" />
      </div>
    )}
    {(data.title?.value || isEditing) && (
      <ContentSdkText
        field={data.title}
        tag={data.titleTag}
        className={titleClassName}
        style={data.textColor ? { color: data.textColor } : undefined}
      />
    )}
    {(data.description?.value || isEditing) && (
      <ContentSdkRichText
        field={data.description}
        className={descClassName}
        style={data.textColor ? { color: data.textColor } : undefined}
      />
    )}
    <PromoCtaButtons
      ctas={data.ctas}
      isEditing={isEditing}
      wrapperClassName={ctaWrapperClassName}
      buttonClassName={ctaClassName}
    />
  </>
);

const EmptyDatasourceFallback = ({
  page,
  params,
  isEditing,
}: {
  page: CommonPromoProps['page'];
  params: CommonPromoProps['params'];
  isEditing: boolean;
}): JSX.Element => (
  <SiteThemeWrapper
    siteName={page?.siteName}
    className={`py-8 text-center text-[var(--common-color-text-muted)] ${params?.styles || ''}`.trim()}
    id={params?.RenderingIdentifier || undefined}
  >
    {isEditing ? 'CommonPromo: No datasource assigned' : null}
  </SiteThemeWrapper>
);

/**
 * Common Variant: 1 Block Left or Right Image (Scriban: Promo - 1 Block Left Or Right Image)
 */
export const LeftOrRightImage = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h2');
  const styles = `${params?.GridParameters || ''} ${params?.styles || ''}`.trim();

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`py-[var(--common-space-section-y)] px-4 font-[var(--common-font-sans)] ${styles}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="w-full">
        <div
          className={`rounded-[var(--common-radius-card)] overflow-hidden flex flex-col md:flex-row items-center gap-8 p-6 md:p-10 bg-[var(--common-color-surface)] text-[var(--common-color-text)] ${
            data.alignment === 'right' ? 'md:flex-row-reverse' : ''
          }`}
          style={{
            ...(data.bgColor ? { backgroundColor: data.bgColor } : {}),
            ...(data.textColor ? { color: data.textColor } : {}),
          }}
        >
          <div className="w-full md:w-1/2 shrink-0">
            <PromoMedia
              desktopImage={data.desktopImage}
              mobileImage={data.mobileImage}
              isEditing={isEditing}
              imageClassName="w-full h-auto rounded-[var(--common-radius-card)] object-cover"
            />
          </div>
          <div className="flex-1 flex flex-col gap-4 text-left">
            <PromoTextContent data={data} isEditing={isEditing} />
          </div>
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: 1 Block Multiple CTAs without image (Scriban: Promo - 1 Block Multiple CTAs)
 */
export const MultipleCTAs = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const styles = `${params?.GridParameters || ''} ${params?.styles || ''}`.trim();

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`py-[var(--common-space-section-y)] px-4 font-[var(--common-font-sans)] ${styles}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="w-full rounded-[var(--common-radius-card)] p-6 md:p-10 bg-[var(--common-color-surface)] text-[var(--common-color-text)] flex flex-col gap-4"
        style={{
          ...(data.bgColor ? { backgroundColor: data.bgColor } : {}),
          ...(data.textColor ? { color: data.textColor } : {}),
        }}
      >
        <PromoTextContent data={data} isEditing={isEditing} />
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Two Block card (Scriban: Promo - 2 Block / Promo - 2 Blocks with Button)
 */
export const TwoBlock = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const styles = `${params?.GridParameters || ''} ${params?.styles || ''}`.trim();

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`h-full font-[var(--common-font-sans)] ${styles}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="flex flex-col h-full rounded-[var(--common-radius-card)] overflow-hidden bg-[var(--common-color-surface-alt)] text-[var(--common-color-text)] border border-[var(--common-color-border)]"
        style={{
          ...(data.bgColor ? { backgroundColor: data.bgColor } : {}),
          ...(data.textColor ? { color: data.textColor } : {}),
        }}
      >
        <div className="w-full overflow-hidden">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="w-full h-auto object-cover"
          />
        </div>
        <div className="flex flex-col flex-1 p-6 text-left gap-3">
          <PromoTextContent
            data={data}
            isEditing={isEditing}
            ctaWrapperClassName="flex flex-wrap gap-3 mt-auto pt-3"
          />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Three Block card (Scriban: Promo - 3 Blocks)
 */
export const ThreeBlock = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const styles = `${params?.GridParameters || ''} ${params?.styles || ''}`.trim();

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`h-full font-[var(--common-font-sans)] ${styles}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="flex flex-col h-full rounded-[var(--common-radius-card-sm)] overflow-hidden bg-[var(--common-color-surface-alt)] text-[var(--common-color-text)] border border-[var(--common-color-border)]"
        style={{
          ...(data.bgColor ? { backgroundColor: data.bgColor } : {}),
          ...(data.textColor ? { color: data.textColor } : {}),
        }}
      >
        <div className="w-full overflow-hidden">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="w-full aspect-[3/2] object-cover"
          />
        </div>
        <div className="flex flex-col flex-1 p-5 text-left gap-2">
          <PromoTextContent
            data={data}
            isEditing={isEditing}
            titleClassName="text-lg leading-[26px] font-bold text-[var(--common-color-title)]"
            descClassName="text-base leading-6 text-[var(--common-color-text)]"
            ctaWrapperClassName="flex flex-col gap-2 mt-auto pt-4"
            ctaClassName="w-full"
          />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Four Block card (Scriban: Promo - 4 Blocks)
 */
export const FourBlock = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const styles = `${params?.GridParameters || ''} ${params?.styles || ''}`.trim();

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`h-full font-[var(--common-font-sans)] ${styles}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="flex flex-col h-full rounded-[var(--common-radius-card)] overflow-hidden bg-[var(--common-color-surface-alt)] text-[var(--common-color-text)] border border-[var(--common-color-border)]"
        style={{
          ...(data.bgColor ? { backgroundColor: data.bgColor } : {}),
          ...(data.textColor ? { color: data.textColor } : {}),
        }}
      >
        <div className="w-full overflow-hidden">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="w-full h-auto object-cover"
          />
        </div>
        <div className="flex flex-col flex-1 px-4 pt-4 pb-6 gap-2 text-left">
          <PromoTextContent
            data={data}
            isEditing={isEditing}
            titleClassName="text-xl leading-[26px] font-bold tracking-tight text-[var(--common-color-title)]"
            descClassName="text-base leading-5 text-[var(--common-color-text)]"
            ctaWrapperClassName="flex flex-wrap gap-2 mt-auto pt-3"
          />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Four Block with Overlay text (Scriban: Promo - 4 Blocks With Overlay)
 */
export const FourBlockOverlay = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const styles = `${params?.GridParameters || ''} ${params?.styles || ''}`.trim();

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`h-full font-[var(--common-font-sans)] ${styles}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="relative h-full min-h-[260px] rounded-[var(--common-radius-card)] overflow-hidden">
        <PromoMedia
          desktopImage={data.desktopImage}
          mobileImage={data.mobileImage}
          isEditing={isEditing}
          imageClassName="w-full h-full object-cover"
        />
        <div
          className="absolute bottom-4 inset-x-2.5 min-h-[130px] rounded-[5px] px-5 py-4 bg-[var(--common-color-overlay-bg)] text-[var(--common-color-text)]"
          style={{
            ...(data.bgColor ? { backgroundColor: data.bgColor } : {}),
            ...(data.textColor ? { color: data.textColor } : {}),
          }}
        >
          <PromoTextContent
            data={data}
            isEditing={isEditing}
            titleClassName="text-lg leading-[26px] font-bold tracking-tight mb-3 text-[var(--common-color-title)]"
            descClassName="text-sm leading-5 text-[var(--common-color-text)]"
            ctaWrapperClassName="flex flex-wrap gap-2 mt-3"
          />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Big Center Image (Scriban: Promo - 1 Block Big Center Image With Description)
 */
export const BigCenterImage = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h2');
  const styles = `${params?.GridParameters || ''} ${params?.styles || ''}`.trim();

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`py-[var(--common-space-section-y)] px-4 font-[var(--common-font-sans)] ${styles}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="w-full flex flex-col items-center text-center"
        style={{
          ...(data.bgColor ? { backgroundColor: data.bgColor } : {}),
          ...(data.textColor ? { color: data.textColor } : {}),
        }}
      >
        <div className="w-full">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="w-full h-auto rounded-[var(--common-radius-card)] object-cover"
          />
        </div>
        <div className="mt-8 md:mt-14 px-2.5 flex flex-col items-center gap-3 text-[var(--common-color-primary-hover)]">
          <PromoTextContent
            data={data}
            isEditing={isEditing}
            titleClassName="text-2xl md:text-3xl font-bold text-[var(--common-color-primary-hover)]"
            descClassName="text-base leading-6 text-[var(--common-color-primary-hover)]"
            ctaWrapperClassName="flex flex-wrap justify-center gap-3 mt-4"
          />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Bottom Title (Scriban: Promo - 1 Block Bottom Title)
 */
export const BottomTitle = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const styles = `${params?.GridParameters || ''} ${params?.styles || ''}`.trim();

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`py-[var(--common-space-section-y)] px-4 font-[var(--common-font-sans)] ${styles}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="w-full flex flex-col items-center text-center gap-4"
        style={{
          ...(data.bgColor ? { backgroundColor: data.bgColor } : {}),
          ...(data.textColor ? { color: data.textColor } : {}),
        }}
      >
        <div className="w-full">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="w-full h-auto rounded-[var(--common-radius-card)] object-cover"
          />
        </div>
        <PromoTextContent
          data={data}
          isEditing={isEditing}
          ctaWrapperClassName="flex flex-wrap justify-center gap-3 mt-2"
        />
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Action Block banner (Scriban: Promo - Action Block)
 */
export const ActionBlock = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h2');
  const styles = `${params?.GridParameters || ''} ${params?.styles || ''}`.trim();

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`py-[var(--common-space-section-y)] px-4 font-[var(--common-font-sans)] ${styles}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="w-full">
        <div
          className="rounded-[20px] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 bg-[var(--common-color-primary)] text-[var(--common-color-primary-fg)]"
          style={{
            ...(data.bgColor ? { backgroundColor: data.bgColor } : {}),
            ...(data.textColor ? { color: data.textColor } : {}),
          }}
        >
          <div className="flex-1 min-w-0 text-left flex flex-col gap-2">
            {(data.title?.value || isEditing) && (
              <ContentSdkText
                field={data.title}
                tag={data.titleTag}
                className="text-2xl md:text-[32px] md:leading-[40px] font-bold text-[var(--common-color-primary-fg)]"
                style={data.textColor ? { color: data.textColor } : undefined}
              />
            )}
            {(data.description?.value || isEditing) && (
              <ContentSdkRichText
                field={data.description}
                className="text-base leading-6 text-[var(--common-color-primary-fg)]/90"
                style={data.textColor ? { color: data.textColor } : undefined}
              />
            )}
          </div>
          <PromoCtaButtons
            ctas={data.ctas}
            isEditing={isEditing}
            wrapperClassName="shrink-0 flex flex-wrap gap-3"
            buttonClassName="!bg-[var(--common-color-primary-hover)] !rounded-[var(--common-radius-action-btn)] min-w-[240px] md:min-w-[290px] h-[64px] md:h-[84px] text-lg"
          />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: 2 Blocks with Button (Scriban: Promo - 2 Blocks with Button)
 */
export const TwoBlockWithButton = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h2');

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--2-block-btn py-6 ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="w-full px-4">
        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center rounded-[var(--common-radius-card)] overflow-hidden p-4 md:p-6 bg-[var(--common-color-surface)]"
          style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
        >
          <div className="w-full overflow-hidden rounded-[var(--common-radius-card-sm)]">
            <PromoMedia
              desktopImage={data.desktopImage}
              mobileImage={data.mobileImage}
              isEditing={isEditing}
              imageClassName="w-full h-auto object-cover"
            />
          </div>
          <div className="flex flex-col gap-3">
            <PromoTextContent
              data={data}
              isEditing={isEditing}
              titleClassName="text-2xl md:text-3xl font-bold text-[var(--common-color-title)]"
            />
          </div>
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: 4 Blocks With Links (Scriban: Promo - 4 Blocks - With Links)
 */
export const FourBlockWithLinks = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const primaryLink = data.ctas[0]?.url;
  const hasLink = Boolean(primaryLink?.value?.href);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--4-block-links h-full ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="flex flex-col h-full rounded-[var(--common-radius-card)] overflow-hidden bg-[var(--common-color-surface)] border border-[var(--common-color-border)]"
        style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
      >
        {hasLink && primaryLink ? (
          <ContentSdkLink field={primaryLink} className="block w-full overflow-hidden">
            <PromoMedia
              desktopImage={data.desktopImage}
              mobileImage={data.mobileImage}
              isEditing={isEditing}
              imageClassName="w-full h-auto object-cover"
            />
          </ContentSdkLink>
        ) : (
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="w-full h-auto object-cover"
          />
        )}
        <div className="p-5 flex flex-col gap-2 flex-1">
          {hasLink && primaryLink && (data.title?.value || isEditing) ? (
            <ContentSdkLink field={primaryLink} className="no-underline hover:underline">
              <ContentSdkText
                field={data.title}
                tag={data.titleTag}
                className="text-lg font-bold text-[var(--common-color-title)]"
                style={data.textColor ? { color: data.textColor } : undefined}
              />
            </ContentSdkLink>
          ) : (
            (data.title?.value || isEditing) && (
              <ContentSdkText
                field={data.title}
                tag={data.titleTag}
                className="text-lg font-bold text-[var(--common-color-title)]"
                style={data.textColor ? { color: data.textColor } : undefined}
              />
            )
          )}
          {(data.description?.value || isEditing) && (
            <ContentSdkRichText
              field={data.description}
              className="text-sm leading-6 text-[var(--common-color-text-muted)]"
              style={data.textColor ? { color: data.textColor } : undefined}
            />
          )}
          {(fields.Body?.value || isEditing) && fields.Body && (
            <ContentSdkRichText
              field={fields.Body}
              className="text-sm leading-6 text-[var(--common-color-text-muted)]"
              style={data.textColor ? { color: data.textColor } : undefined}
            />
          )}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: 1 Block Top Title (Scriban: Promo - 1 Block Top Title)
 */
export const TopTitle = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const primaryCta = data.ctas[0];

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--top-title ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="relative overflow-hidden rounded-[var(--common-radius-card)]">
        <PromoMedia
          desktopImage={data.desktopImage}
          mobileImage={data.mobileImage}
          isEditing={isEditing}
          imageClassName="w-full h-auto object-cover"
        />
        <div className="p-5 sm:p-6 bg-[var(--common-color-surface)] flex items-center justify-between gap-4">
          {(data.title?.value || isEditing) && (
            <ContentSdkText
              field={data.title}
              tag={data.titleTag}
              className="text-xl md:text-2xl font-bold text-[var(--common-color-title)]"
              style={data.textColor ? { color: data.textColor } : undefined}
            />
          )}
          {primaryCta?.url && (primaryCta.url.value?.href || isEditing) && (
            <ContentSdkLink
              field={primaryCta.url}
              className="shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[var(--common-color-primary)] text-[var(--common-color-primary-fg)] hover:bg-[var(--common-color-primary-hover)] transition-colors no-underline font-bold"
              style={{
                ...(primaryCta.bgColor ? { backgroundColor: primaryCta.bgColor } : {}),
                ...(primaryCta.textColor ? { color: primaryCta.textColor } : {}),
              }}
            >
              →
            </ContentSdkLink>
          )}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Text on top, Image at bottom (Scriban: Promo - 1 Block Image in Bottom, Promo - Supply Main Page)
 */
export const ImageInBottom = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h2');

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--image-bottom py-6 ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="w-full px-4 flex flex-col gap-6 rounded-[var(--common-radius-card)] p-6 bg-[var(--common-color-surface)]"
        style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
      >
        <div className="flex flex-col gap-3">
          <PromoTextContent
            data={data}
            isEditing={isEditing}
            titleClassName="text-2xl md:text-3xl font-bold text-[var(--common-color-title)]"
          />
          {(fields.Body?.value || isEditing) && fields.Body && (
            <ContentSdkRichText
              field={fields.Body}
              className="text-sm leading-6 text-[var(--common-color-text-muted)]"
              style={data.textColor ? { color: data.textColor } : undefined}
            />
          )}
        </div>
        <div className="w-full overflow-hidden rounded-[var(--common-radius-card-sm)]">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="w-full h-auto object-cover"
          />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Step With Title (Scriban: Promo - Step With Title)
 */
export const StepWithTitle = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--step py-6 ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="w-full px-4 flex flex-col gap-4 p-6 rounded-[var(--common-radius-card)] bg-[var(--common-color-surface)]"
        style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
      >
        {(data.title?.value || isEditing) && (
          <ContentSdkText
            field={data.title}
            tag={data.titleTag}
            className="text-xl md:text-2xl font-bold text-[var(--common-color-title)]"
            style={data.textColor ? { color: data.textColor } : undefined}
          />
        )}
        <div className="w-full overflow-hidden rounded-[var(--common-radius-card-sm)]">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="w-full h-auto object-cover"
          />
        </div>
        {(data.description?.value || isEditing) && (
          <ContentSdkRichText
            field={data.description}
            className="text-base leading-6 text-[var(--common-color-text)]"
            style={data.textColor ? { color: data.textColor } : undefined}
          />
        )}
        {(fields.Body?.value || isEditing) && fields.Body && (
          <ContentSdkRichText
            field={fields.Body}
            className="text-sm leading-6 text-[var(--common-color-text-muted)]"
            style={data.textColor ? { color: data.textColor } : undefined}
          />
        )}
        <PromoCtaButtons ctas={data.ctas} isEditing={isEditing} />
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Supply & Support / Tapes & Labels / Genuine Supplies / SupplyMainPage
 */
export const SupplyAndSupport = (props: CommonPromoProps): JSX.Element => (
  <ImageInBottom {...props} />
);

export const TapesAndLabels = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h2');
  const cta1 = data.ctas[0];
  const showCta1 = Boolean(cta1?.url && (cta1.url.value?.href || cta1.url.value?.text || isEditing));

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--tapes-and-labels h-full ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="flex flex-col justify-between h-full min-h-[400px] md:min-h-[536px] rounded-[var(--common-radius-card)] overflow-hidden bg-[var(--common-color-surface-alt)]"
        style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
      >
        <div className="px-4 pt-8 sm:px-10 sm:pt-10 text-center sm:text-left">
          {(data.title?.value || isEditing) && (
            <ContentSdkText
              field={data.title}
              tag={data.titleTag}
              className="text-[28px] leading-[36px] sm:text-[32px] sm:leading-[42px] font-bold text-[var(--common-color-title)] block"
              style={data.textColor ? { color: data.textColor } : undefined}
            />
          )}
          {(data.description?.value || isEditing) && (
            <ContentSdkRichText
              field={data.description}
              className="mt-3 text-base leading-6 text-[var(--common-color-text)]"
              style={data.textColor ? { color: data.textColor } : undefined}
            />
          )}
          {showCta1 && cta1?.url && (
            <div className="mt-5 flex justify-center sm:justify-start">
              <ContentSdkLink
                field={cta1.url}
                className="inline-flex items-center justify-center font-bold whitespace-nowrap rounded-[var(--common-radius-button)] px-7 py-2.5 min-w-[160px] text-sm md:text-base bg-[var(--common-color-primary)] text-[var(--common-color-primary-fg)] hover:bg-[var(--common-color-primary-hover)] transition-colors no-underline"
                style={{
                  ...(cta1.bgColor ? { backgroundColor: cta1.bgColor } : {}),
                  ...(cta1.textColor
                    ? { color: cta1.textColor, border: `1px solid ${cta1.textColor}` }
                    : {}),
                }}
              />
            </div>
          )}
        </div>
        <div className="w-full mt-4">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="w-full h-auto object-cover object-bottom block mx-auto"
          />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const GenuineSupplies = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h2');
  const cta1 = data.ctas[0];
  const showCta1 = Boolean(cta1?.url && (cta1.url.value?.href || cta1.url.value?.text || isEditing));

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--genuine-supplies h-full ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="flex flex-col justify-between h-full min-h-[400px] md:min-h-[536px] rounded-[var(--common-radius-card)] overflow-hidden bg-[var(--common-color-surface-alt)]"
        style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
      >
        <div className="px-4 pt-8 sm:px-10 sm:pt-10">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-5 text-center sm:text-left">
            {(data.title?.value || isEditing) && (
              <ContentSdkText
                field={data.title}
                tag={data.titleTag}
                className="text-[28px] leading-[36px] sm:text-[32px] sm:leading-[42px] font-bold text-[var(--common-color-title)] block"
                style={data.textColor ? { color: data.textColor } : undefined}
              />
            )}

            {(data.description?.value || isEditing) && (
              <ContentSdkRichText
                field={data.description}
                className="block sm:hidden text-base leading-[1.375] text-[var(--common-color-text)]"
                style={data.textColor ? { color: data.textColor } : undefined}
              />
            )}

            {showCta1 && cta1?.url && (
              <div className="shrink-0 flex justify-center sm:justify-end">
                <ContentSdkLink
                  field={cta1.url}
                  className="inline-flex items-center justify-center font-bold whitespace-nowrap rounded-[var(--common-radius-button)] px-7 py-2.5 min-w-[160px] text-sm md:text-base bg-[var(--common-color-primary)] text-[var(--common-color-primary-fg)] hover:bg-[var(--common-color-primary-hover)] transition-colors no-underline"
                  style={{
                    ...(cta1.bgColor ? { backgroundColor: cta1.bgColor } : {}),
                    ...(cta1.textColor
                      ? { color: cta1.textColor, border: `1px solid ${cta1.textColor}` }
                      : {}),
                  }}
                />
              </div>
            )}
          </div>

          {(data.description?.value || isEditing) && (
            <ContentSdkRichText
              field={data.description}
              className="hidden sm:block mt-3 text-base leading-6 text-[var(--common-color-text)]"
              style={data.textColor ? { color: data.textColor } : undefined}
            />
          )}
        </div>

        <div className="w-full mt-4">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="w-full h-auto object-contain object-bottom block mx-auto"
          />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const SupplyMainPage = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--supply-main py-8 text-center ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="max-w-3xl mx-auto px-4">
        {(data.title?.value || isEditing) && (
          <ContentSdkText
            field={data.title}
            tag={data.titleTag}
            className="text-[28px] md:text-[32px] font-bold text-[var(--common-color-title)] block"
            style={data.textColor ? { color: data.textColor } : undefined}
          />
        )}
        {(data.description?.value || isEditing) && (
          <ContentSdkRichText
            field={data.description}
            className="mt-2 text-base leading-6 text-[var(--common-color-text)]"
            style={data.textColor ? { color: data.textColor } : undefined}
          />
        )}
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: No Action Block (Scriban: Promo - No Action Block)
 */
export const NoActionBlock = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h2');

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--no-action py-6 ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="w-full px-4">
        <div
          className="text-center py-4 md:py-6"
          style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
        >
          {(data.title?.value || isEditing) && (
            <ContentSdkText
              field={data.title}
              tag={data.titleTag}
              className="text-[28px] md:text-[32px] leading-[36px] md:leading-[40px] font-bold text-[var(--common-color-title)] mb-3 block"
              style={data.textColor ? { color: data.textColor } : undefined}
            />
          )}
          {(data.description?.value || isEditing) && (
            <ContentSdkRichText
              field={data.description}
              className="text-base leading-6 text-[var(--common-color-text)]"
              style={data.textColor ? { color: data.textColor } : undefined}
            />
          )}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Media Contact (Scriban: Promo - Media Contact)
 */
export const MediaContact = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--media-contact py-6 ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="w-full px-4 p-6 rounded-[var(--common-radius-card-sm)] bg-[var(--common-color-surface)] border border-[var(--common-color-border)]"
        style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
      >
        {(data.title?.value || isEditing) && (
          <ContentSdkText
            field={data.title}
            tag={data.titleTag}
            className="text-xl md:text-2xl font-bold text-[var(--common-color-title)] mb-3 block"
            style={data.textColor ? { color: data.textColor } : undefined}
          />
        )}
        {(data.description?.value || isEditing) && (
          <ContentSdkRichText
            field={data.description}
            className="text-base leading-6 text-[var(--common-color-text)]"
            style={data.textColor ? { color: data.textColor } : undefined}
          />
        )}
      </div>
    </SiteThemeWrapper>
  );
};

const ContactOrPromoHorizontal = ({
  props,
  imagePosition,
  variant = 'contact-us',
}: {
  props: CommonPromoProps;
  imagePosition: 'left' | 'right';
  variant?: 'contact-us' | 'promotions';
}): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const isPromotions = variant === 'promotions';

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--${variant} py-6 ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="w-full px-4">
        <div
          className={`flex flex-col ${
            imagePosition === 'right' ? 'md:flex-row-reverse' : 'md:flex-row'
          } items-stretch overflow-hidden ${
            isPromotions
              ? 'rounded-t-[12px] md:rounded-[12px] bg-[#F5F5F5]'
              : 'rounded-[12px] bg-[var(--common-color-surface-alt)]'
          }`}
          style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
        >
          <div className="w-full md:w-[30%] shrink-0">
            <PromoMedia
              desktopImage={data.desktopImage}
              mobileImage={data.mobileImage}
              isEditing={isEditing}
              imageClassName="w-full h-full object-cover block"
            />
          </div>
          <div
            className={`w-full md:w-[70%] flex flex-col justify-center gap-3 ${
              isPromotions ? 'px-4 py-6 md:px-10 md:py-[60px]' : 'px-4 py-6 md:p-8'
            }`}
          >
            <PromoTextContent
              data={data}
              isEditing={isEditing}
              titleClassName={
                isPromotions
                  ? 'text-[32px] leading-[40px] font-bold text-[var(--common-color-title)]'
                  : 'text-[28px] leading-[36px] font-bold text-[var(--common-color-title)]'
              }
              descClassName="text-base leading-[22px] text-[var(--common-color-text)] mb-4"
            />
          </div>
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const ContactUsLeftImage = (props: CommonPromoProps): JSX.Element => (
  <ContactOrPromoHorizontal props={props} imagePosition="left" variant="contact-us" />
);

export const ContactUsRightImage = (props: CommonPromoProps): JSX.Element => (
  <ContactOrPromoHorizontal props={props} imagePosition="right" variant="contact-us" />
);

export const PromotionsLeftImage = (props: CommonPromoProps): JSX.Element => (
  <ContactOrPromoHorizontal props={props} imagePosition="left" variant="promotions" />
);

/**
 * Common Variant: Homepage Business Solution (Scriban: Promo - Homepage business solution)
 */
export const HomepageBusinessSolution = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const primaryLink = data.ctas[0]?.url;
  const hasLink = Boolean(primaryLink?.value?.href);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--homepage-solution h-full ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="flex flex-col h-full rounded-[var(--common-radius-card)] overflow-hidden bg-[var(--common-color-surface)]"
        style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
      >
        <div className="w-full overflow-hidden">
          {hasLink && primaryLink ? (
            <ContentSdkLink field={primaryLink} className="block">
              <PromoMedia
                desktopImage={data.desktopImage}
                mobileImage={data.mobileImage}
                isEditing={isEditing}
                imageClassName="w-full h-auto object-cover"
              />
            </ContentSdkLink>
          ) : (
            <PromoMedia
              desktopImage={data.desktopImage}
              mobileImage={data.mobileImage}
              isEditing={isEditing}
              imageClassName="w-full h-auto object-cover"
            />
          )}
        </div>
        <div className="p-6 flex flex-col gap-3 flex-1">
          <PromoTextContent
            data={data}
            isEditing={isEditing}
            titleClassName="text-xl md:text-2xl font-bold text-[var(--common-color-title)]"
          />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Homepage Bottom Title (Scriban: Promo - Homepage with bottom title)
 */
export const HomepageBottomTitle = (props: CommonPromoProps): JSX.Element => (
  <BottomTitle {...props} />
);

/**
 * Common Variant: Industry Promo (Scriban: Industry Promo - Industry Page)
 */
export const IndustryPromo = (props: CommonPromoProps): JSX.Element => (
  <FourBlockWithLinks {...props} />
);

/**
 * Common Variant: 1 Block Bottom Title Image Only (Promo - 1 Block Bottom Title Image Only)
 */
export const BottomTitleImageOnly = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const primaryLink = data.ctas[0]?.url;
  const hasLink = Boolean(primaryLink?.value?.href);

  const media = (
    <PromoMedia
      desktopImage={data.desktopImage}
      mobileImage={data.mobileImage}
      isEditing={isEditing}
      imageClassName="w-full h-auto object-cover"
    />
  );

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--bottom-title-image-only h-full ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div
        className="flex flex-col h-full rounded-[var(--common-radius-card)] overflow-hidden bg-[var(--common-color-surface)]"
        style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
      >
        <div className="w-full overflow-hidden">
          {hasLink && primaryLink ? (
            <ContentSdkLink field={primaryLink} className="block">
              {media}
            </ContentSdkLink>
          ) : (
            media
          )}
        </div>
        {(data.title?.value || isEditing) && (
          <div className="p-4 text-center">
            {hasLink && primaryLink ? (
              <ContentSdkLink field={primaryLink} className="no-underline hover:underline">
                <ContentSdkText
                  field={data.title}
                  tag={data.titleTag}
                  className="text-lg md:text-xl font-bold text-[var(--common-color-title)]"
                  style={data.textColor ? { color: data.textColor } : undefined}
                />
              </ContentSdkLink>
            ) : (
              <ContentSdkText
                field={data.title}
                tag={data.titleTag}
                className="text-lg md:text-xl font-bold text-[var(--common-color-title)]"
                style={data.textColor ? { color: data.textColor } : undefined}
              />
            )}
          </div>
        )}
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * Common Variant: Home Page Categories (Promo - Home page categories)
 */
export const HomePageCategories = (props: CommonPromoProps): JSX.Element => (
  <BottomTitleImageOnly {...props} />
);

export const Default = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const sxaStyles = params?.styles || '';
  if (sxaStyles.includes('promo-2-block')) return <TwoBlock {...props} />;
  if (sxaStyles.includes('promo-3-blocks')) return <ThreeBlock {...props} />;
  if (sxaStyles.includes('promo-4-blocks-overlay-variant')) return <FourBlockOverlay {...props} />;
  if (sxaStyles.includes('promo-4-blocks-variant')) return <FourBlock {...props} />;
  if (sxaStyles.includes('promo-brother-big-center-image')) return <BigCenterImage {...props} />;
  if (sxaStyles.includes('promo-brother-action-block')) return <ActionBlock {...props} />;
  if (sxaStyles.includes('promo-no-action-block')) return <NoActionBlock {...props} />;
  if (sxaStyles.includes('promo-brother-multipe-cta')) return <MultipleCTAs {...props} />;
  if (sxaStyles.includes('cxa-contact-us-promo-component')) return <ContactUsLeftImage {...props} />;
  if (sxaStyles.includes('cxa-promotions-promo-component')) return <PromotionsLeftImage {...props} />;
  if (sxaStyles.includes('brother-promo-homepage-business-solution')) {
    return <HomepageBusinessSolution {...props} />;
  }
  if (sxaStyles.includes('promo-homepage-bottom-button')) return <HomepageBottomTitle {...props} />;

  return <LeftOrRightImage {...props} />;
};


/**
 * HKSTP Variant: 4-Card Programme Grid item (Title top, centered circular image, LEARN MORE + blue circle arrow)
 */
export const HkstpProgramCard = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const cta1 = data.ctas[0];
  const showCta1 = Boolean(cta1?.url && (cta1.url.value?.href || cta1.url.value?.text || isEditing));

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--hkstp-card ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="hkstp-program-card">
        <div className="hkstp-program-card-header">
          {(data.title?.value || isEditing) && (
            <ContentSdkText field={data.title} tag={data.titleTag} className="hkstp-program-card-title" />
          )}
        </div>
        <div className="hkstp-program-card-media">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="hkstp-program-card-img"
          />
        </div>
        {showCta1 && cta1?.url && (
          <div className="hkstp-program-card-footer">
            <ContentSdkLink field={cta1.url} className="hkstp-circle-cta" />
          </div>
        )}
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * HKSTP Variant: Dark Co-Incubation Intro block
 */
export const HkstpDarkIntro = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h2');

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--hkstp-dark ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="hkstp-dark-intro">
        {(data.title?.value || isEditing) && (
          <ContentSdkText field={data.title} tag={data.titleTag} className="hkstp-dark-title" />
        )}
        {(data.description?.value || isEditing) && (
          <ContentSdkRichText field={data.description} className="hkstp-dark-desc" />
        )}
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * HKSTP Variant: Sticky Blue Ecosystem Sidebar
 */
export const HkstpEcosystemSidebar = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h2');

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--hkstp-sidebar ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="hkstp-ecosystem-sidebar">
        {(data.title?.value || isEditing) && (
          <ContentSdkText field={data.title} tag={data.titleTag} className="hkstp-sidebar-title" />
        )}
        {(data.description?.value || isEditing) && (
          <ContentSdkRichText field={data.description} className="hkstp-sidebar-desc" />
        )}
        <ul className="hkstp-sidebar-stepper" aria-label="Ecosystem stages">
          {['PROGRAMMES', 'FUNDING', 'MENTORSHIP', 'ALUMNI'].map((label, idx) => (
            <li key={label} className={`hkstp-sidebar-step ${idx === 0 ? 'is-active' : ''}`}>
              <span className="hkstp-sidebar-dot" aria-hidden="true" />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * HKSTP Variant: Horizontal Ecosystem Feature Card (Text + circular CTA left, 500x500 image right)
 */
export const HkstpEcosystemCard = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const cta1 = data.ctas[0];
  const showCta1 = Boolean(cta1?.url && (cta1.url.value?.href || cta1.url.value?.text || isEditing));

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--hkstp-eco-card ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="hkstp-eco-card">
        <div className="hkstp-eco-card-text">
          {(data.title?.value || isEditing) && (
            <ContentSdkText field={data.title} tag={data.titleTag} className="hkstp-eco-card-title" />
          )}
          {(data.description?.value || isEditing) && (
            <ContentSdkRichText field={data.description} className="hkstp-eco-card-desc" />
          )}
          {showCta1 && cta1?.url && (
            <div className="hkstp-eco-card-cta-wrap">
              <ContentSdkLink field={cta1.url} className="hkstp-circle-cta hkstp-circle-cta--inline" />
            </div>
          )}
        </div>
        <div className="hkstp-eco-card-media">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="hkstp-eco-card-img"
          />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * HKSTP Variant: Overview Left Intro (White column)
 */
export const HkstpOverviewIntro = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--hkstp-overview-intro ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="hkstp-overview-left">
        {(data.title?.value || isEditing) && (
          <ContentSdkText field={data.title} tag={data.titleTag} className="hkstp-overview-title" />
        )}
        {(data.description?.value || isEditing) && (
          <ContentSdkRichText field={data.description} className="hkstp-overview-copy" />
        )}
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * HKSTP Variant: Overview Right Dark Card (#1c1c1c with benefits + criteria)
 */
export const HkstpOverviewDarkCard = (props: CommonPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h4');

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--hkstp-overview-dark ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="hkstp-overview-right">
        {(data.description?.value || isEditing) && (
          <ContentSdkRichText field={data.description} className="hkstp-overview-dark-rich" />
        )}
      </div>
    </SiteThemeWrapper>
  );
};


/**
 * HKSTP Variant: 50/50 Split Feature (Image left, Title + Description + Circle Arrow CTA right)
 */
const HkstpSplitFeatureBase = (props: CommonPromoProps, reverse: boolean): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h3');
  const cta1 = data.ctas[0];
  const showCta1 = Boolean(cta1?.url && (cta1.url.value?.href || cta1.url.value?.text || isEditing));

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-promo common-promo--hkstp-split ${reverse ? 'common-promo--hkstp-split-reverse' : ''} ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier || undefined}
    >
      <div className="hkstp-split-inner">
        <div className="hkstp-split-media">
          <PromoMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
            imageClassName="hkstp-split-img"
          />
        </div>
        <div className="hkstp-split-body">
          {(data.title?.value || isEditing) && (
            <ContentSdkText field={data.title} tag={data.titleTag} className="hkstp-split-title" />
          )}
          {(data.description?.value || isEditing) && (
            <ContentSdkRichText field={data.description} className="hkstp-split-desc" />
          )}
          {showCta1 && cta1?.url && (
            <ContentSdkLink field={cta1.url} className="hkstp-split-cta" />
          )}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const HkstpSplitFeature = (props: CommonPromoProps): JSX.Element =>
  HkstpSplitFeatureBase(props, false);

export const HkstpSplitFeatureReverse = (props: CommonPromoProps): JSX.Element =>
  HkstpSplitFeatureBase(props, true);
