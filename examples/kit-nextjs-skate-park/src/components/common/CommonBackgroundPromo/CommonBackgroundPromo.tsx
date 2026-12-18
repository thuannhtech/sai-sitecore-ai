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
import './CommonBackgroundPromo.css';

interface DroplinkItem {
  id?: string;
  url?: string;
  name?: string;
  displayName?: string;
  fields?: Record<string, Field<string> | unknown>;
  value?: string;
}

export interface CommonBackgroundPromoFields {
  Title?: Field<string>;
  TitleTag?: Field<string>;
  Description?: RichTextField;
  'Desktop Image'?: ImageField;
  DesktopImage?: ImageField;
  'Mobile Image'?: ImageField;
  MobileImage?: ImageField;
  'CTA 1 URL'?: LinkField;
  CTA1URL?: LinkField;
  'CTA 1 Background Color'?: Field<string>;
  CTA1BackgroundColor?: Field<string>;
  'CTA 1 Text Color'?: Field<string>;
  CTA1TextColor?: Field<string>;
  'CTA 2 URL'?: LinkField;
  CTA2URL?: LinkField;
  'CTA 2 Background Color'?: Field<string>;
  CTA2BackgroundColor?: Field<string>;
  'CTA 2 Text Color'?: Field<string>;
  CTA2TextColor?: Field<string>;
  'Background Color'?: Field<string>;
  BackgroundColor?: Field<string>;
  'Text Color'?: Field<string>;
  TextColor?: Field<string>;
  'Text Alignment'?: DroplinkItem | Field<string> | null;
  TextAlignment?: DroplinkItem | Field<string> | null;
  HTMLID?: Field<string>;
  [key: string]: unknown;
}

export type CommonBackgroundPromoProps = ComponentProps & {
  fields?: CommonBackgroundPromoFields;
};

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
type TextAlignment = 'left' | 'center' | 'right';

const VALID_HEADING_TAGS = new Set<HeadingTag>(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

const hasMediaSrc = (image?: ImageField): boolean => Boolean(image?.value?.src);

const pickImageField = (...candidates: Array<ImageField | undefined>): ImageField | undefined =>
  candidates.find((f) => hasMediaSrc(f)) ?? candidates.find(Boolean);

const pickLinkField = (...candidates: Array<LinkField | undefined>): LinkField | undefined =>
  candidates.find((f) => Boolean(f?.value?.href)) ?? candidates.find(Boolean);

const resolveHeadingTag = (tagField?: Field<string>, fallback: HeadingTag = 'h3'): HeadingTag => {
  const raw = tagField?.value?.toLowerCase().trim() as HeadingTag | undefined;
  return raw && VALID_HEADING_TAGS.has(raw) ? raw : fallback;
};

const resolveTextAlignment = (alignment?: DroplinkItem | Field<string> | null): TextAlignment => {
  if (!alignment) return 'center';
  const item = alignment as DroplinkItem;
  const candidate = (
    item.name ||
    item.displayName ||
    (item.fields?.Value as Field<string> | undefined)?.value ||
    (alignment as { value?: string }).value ||
    ''
  )
    .toLowerCase()
    .trim();

  if (candidate.endsWith('left')) return 'left';
  if (candidate.endsWith('right')) return 'right';
  return 'center';
};

interface PromoCta {
  url?: LinkField;
  bgColor?: string;
  textColor?: string;
}

interface NormalizedData {
  title?: Field<string>;
  titleTag: HeadingTag;
  description?: RichTextField;
  desktopImage?: ImageField;
  mobileImage?: ImageField;
  ctas: PromoCta[];
  bgColor?: string;
  textColor?: string;
  alignment: TextAlignment;
  htmlId?: string;
}

const normalizeFields = (fields: CommonBackgroundPromoFields): NormalizedData => {
  const cta1Url = pickLinkField(fields['CTA 1 URL'], fields.CTA1URL);
  const cta2Url = pickLinkField(fields['CTA 2 URL'], fields.CTA2URL);

  const ctas: PromoCta[] = [
    {
      url: cta1Url,
      bgColor: fields['CTA 1 Background Color']?.value || fields.CTA1BackgroundColor?.value,
      textColor: fields['CTA 1 Text Color']?.value || fields.CTA1TextColor?.value,
    },
    ...(cta2Url?.value?.href
      ? [
        {
          url: cta2Url,
          bgColor: fields['CTA 2 Background Color']?.value || fields.CTA2BackgroundColor?.value,
          textColor: fields['CTA 2 Text Color']?.value || fields.CTA2TextColor?.value,
        },
      ]
      : []),
  ];

  return {
    title: fields.Title,
    titleTag: resolveHeadingTag(fields.TitleTag, 'h3'),
    description: fields.Description,
    desktopImage: pickImageField(fields['Desktop Image'], fields.DesktopImage),
    mobileImage: pickImageField(fields['Mobile Image'], fields.MobileImage),
    ctas,
    bgColor: fields['Background Color']?.value || fields.BackgroundColor?.value || undefined,
    textColor: fields['Text Color']?.value || fields.TextColor?.value || undefined,
    alignment: resolveTextAlignment(fields['Text Alignment'] ?? fields.TextAlignment),
    htmlId: fields.HTMLID?.value || undefined,
  };
};

const BackgroundMedia = ({
  desktopImage,
  mobileImage,
  isEditing,
  imageClassName = 'w-full h-full object-cover',
}: {
  desktopImage?: ImageField;
  mobileImage?: ImageField;
  isEditing: boolean;
  imageClassName?: string;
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
            {...getImageDimensions(desktopImage, 1920, 600)}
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

const PromoButtons = ({
  ctas,
  isEditing,
}: {
  ctas: PromoCta[];
  isEditing: boolean;
}): JSX.Element | null => {
  const visibleCtas = ctas.filter((c) => isEditing || Boolean(c.url?.value?.href));
  if (visibleCtas.length === 0) return null;

  const baseClasses =
    'inline-flex items-center justify-center font-bold transition-colors ' +
    'rounded-[var(--common-radius-button)] px-7 py-2.5 min-w-[160px] text-sm md:text-base ' +
    'bg-[var(--common-color-primary)] text-[var(--common-color-primary-fg)] ' +
    'hover:bg-[var(--common-color-primary-hover)]';

  return (
    <div className="mt-4 flex flex-wrap gap-3">
      {visibleCtas.map((cta, index) => {
        if (!cta.url) return null;
        const style: React.CSSProperties = {
          ...(cta.bgColor ? { backgroundColor: cta.bgColor } : {}),
          ...(cta.textColor ? { color: cta.textColor } : {}),
        };
        return (
          <ContentSdkLink
            key={index}
            field={cta.url}
            className={baseClasses}
            style={Object.keys(style).length > 0 ? style : undefined}
          />
        );
      })}
    </div>
  );
};

const EmptyDatasourceFallback = ({
  page,
  params,
  isEditing,
}: {
  page: CommonBackgroundPromoProps['page'];
  params: CommonBackgroundPromoProps['params'];
  isEditing: boolean;
}): JSX.Element => {
  if (!isEditing) return <></>;
  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-background-promo ${params?.styles || ''}`}
    >
      <div className="p-6 border border-dashed border-[var(--common-color-border)] rounded-[var(--common-radius-card-sm)] text-[var(--common-color-text-muted)] text-sm">
        CommonBackgroundPromo: Please assign a datasource item.
      </div>
    </SiteThemeWrapper>
  );
};

export const Standard = (props: CommonBackgroundPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-background-promo relative overflow-hidden rounded-[var(--common-radius-card)] bg-[var(--common-color-surface)] ${params?.styles || ''}`}
      id={data.htmlId || params?.RenderingIdentifier}
    >
      <div
        className="relative min-h-[280px] flex items-center"
        style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
      >
        <div className="absolute inset-0">
          <BackgroundMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
          />
        </div>
        <div className="relative z-10 w-full max-w-2xl p-6 md:p-10 bg-[var(--common-color-overlay-bg)] m-4 md:m-8 rounded-[var(--common-radius-card-sm)]">
          {(data.title?.value || isEditing) && (
            <ContentSdkText
              field={data.title}
              tag={data.titleTag}
              className="text-2xl md:text-3xl font-bold text-[var(--common-color-title)] mb-3 block"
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
          <PromoButtons ctas={data.ctas} isEditing={isEditing} />
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

const ellAlignClasses: Record<TextAlignment, string> = {
  left: 'justify-start text-left',
  right: 'justify-end text-right',
  center: 'justify-center text-center',
};

export const EllOverlay = (props: CommonBackgroundPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields);
  const heightClass = data.alignment === 'center' ? 'min-h-[360px] max-h-[800px]' : 'min-h-[350px]';

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-background-promo common-background-promo--ell relative w-full overflow-hidden ${params?.styles || ''}`}
      id={data.htmlId || params?.RenderingIdentifier}
    >
      <div
        className={`relative w-full flex items-center ${heightClass} ${ellAlignClasses[data.alignment]}`}
        style={data.bgColor ? { backgroundColor: data.bgColor } : undefined}
      >
        <div className="absolute inset-0">
          <BackgroundMedia
            desktopImage={data.desktopImage}
            mobileImage={data.mobileImage}
            isEditing={isEditing}
          />
        </div>
        <div className="relative z-10 w-full max-w-xl p-6 md:p-10 mx-4 md:mx-12">
          {(data.title?.value || isEditing) && (
            <ContentSdkText
              field={data.title}
              tag={data.titleTag}
              className="text-2xl md:text-4xl font-bold text-[var(--common-color-title)] mb-3 block"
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
          <div className={data.alignment === 'center' ? 'flex justify-center' : ''}>
            <PromoButtons ctas={data.ctas} isEditing={isEditing} />
          </div>
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const Default = (props: CommonBackgroundPromoProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const sxaStyles = params?.styles || '';
  if (sxaStyles.includes('brother-ell')) return <EllOverlay {...props} />;

  return <Standard {...props} />;
};
