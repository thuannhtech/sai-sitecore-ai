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
          <ContentSdkImage field={desktopImage} className={imageClassName} />
        </div>
      )}
      {showMobile && mobileImage && (
        <div className={showDesktop ? 'block sm:hidden w-full h-full' : 'block w-full h-full'}>
          <ContentSdkImage field={mobileImage} className={imageClassName} />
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
      <div className="max-w-6xl mx-auto">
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
        className="max-w-4xl mx-auto rounded-[var(--common-radius-card)] p-6 md:p-10 bg-[var(--common-color-surface)] text-[var(--common-color-text)] flex flex-col gap-4"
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
        className="max-w-5xl mx-auto flex flex-col items-center text-center"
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
        className="max-w-5xl mx-auto flex flex-col items-center text-center gap-4"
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
      <div className="max-w-6xl mx-auto">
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
  if (sxaStyles.includes('promo-brother-multipe-cta')) return <MultipleCTAs {...props} />;

  return <LeftOrRightImage {...props} />;
};
