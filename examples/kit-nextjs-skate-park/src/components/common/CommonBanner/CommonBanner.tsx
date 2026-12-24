'use client';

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
import './CommonBanner.css';

interface DroplinkItem {
  id?: string;
  url?: string;
  name?: string;
  displayName?: string;
  fields?: Record<string, Field<string> | unknown>;
  value?: string;
}

export interface CommonBannerFields {
  Title?: Field<string>;
  TitleTag?: Field<string>;
  Description?: RichTextField;
  DesktopImage?: ImageField;
  'Desktop Image'?: ImageField;
  MobileImage?: ImageField;
  'Mobile Image'?: ImageField;
  Icon?: ImageField;
  CTA1URL?: LinkField;
  'CTA 1 URL'?: LinkField;
  CTA1Label?: Field<string>;
  'CTA 1 Label'?: Field<string>;
  CTA1BackgroundColor?: Field<string>;
  'CTA 1 Background Color'?: Field<string>;
  CTA1TextColor?: Field<string>;
  'CTA 1 Text Color'?: Field<string>;
  CTA2URL?: LinkField;
  'CTA 2 URL'?: LinkField;
  CTA2BackgroundColor?: Field<string>;
  'CTA 2 Background Color'?: Field<string>;
  CTA2TextColor?: Field<string>;
  'CTA 2 Text Color'?: Field<string>;
  OverplayBackgroundColor?: Field<string>;
  OverlayBackgroundColor?: Field<string>;
  'Overlay Background Color'?: Field<string>;
  TextColor?: Field<string>;
  'Text Color'?: Field<string>;
  ContentAlignment?: DroplinkItem | Field<string> | null;
  'Content Alignment'?: DroplinkItem | Field<string> | null;
  VideoScript?: Field<string>;
  'Video Script'?: Field<string>;
  HTMLID?: Field<string>;
  [key: string]: unknown;
}

export type CommonBannerProps = ComponentProps & {
  fields?: CommonBannerFields;
};

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
type ContentAlignment = 'left' | 'center' | 'right';

const VALID_HEADING_TAGS = new Set<HeadingTag>(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

const hasMediaSrc = (image?: ImageField): boolean => Boolean(image?.value?.src);

const pickTextField = (...candidates: Array<Field<string> | undefined>): Field<string> | undefined =>
  candidates.find((f) => Boolean(f?.value)) ?? candidates.find(Boolean);

const pickImageField = (...candidates: Array<ImageField | undefined>): ImageField | undefined =>
  candidates.find((f) => hasMediaSrc(f)) ?? candidates.find(Boolean);

const pickLinkField = (...candidates: Array<LinkField | undefined>): LinkField | undefined =>
  candidates.find((f) => Boolean(f?.value?.href)) ?? candidates.find(Boolean);

const resolveHeadingTag = (tagField?: Field<string>, fallback: HeadingTag = 'h1'): HeadingTag => {
  const raw = tagField?.value?.toLowerCase().trim() as HeadingTag | undefined;
  return raw && VALID_HEADING_TAGS.has(raw) ? raw : fallback;
};

const resolveContentAlignment = (
  alignment?: DroplinkItem | Field<string> | null
): ContentAlignment => {
  if (!alignment) return 'left';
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

  if (candidate.endsWith('right')) return 'right';
  if (candidate.endsWith('center')) return 'center';
  return 'left';
};

interface BannerCtaConfig {
  url?: LinkField;
  bgColor?: string;
  textColor?: string;
}

interface NormalizedBannerData {
  title?: Field<string>;
  titleTag: HeadingTag;
  description?: RichTextField;
  desktopImage?: ImageField;
  mobileImage?: ImageField;
  icon?: ImageField;
  ctas: BannerCtaConfig[];
  backLabel?: Field<string>;
  overlayBgColor?: string;
  textColor?: string;
  alignment: ContentAlignment;
  videoScript?: string;
  htmlId?: string;
}

const normalizeFields = (
  fields: CommonBannerFields,
  defaultHeadingTag: HeadingTag = 'h1'
): NormalizedBannerData => {
  const cta1Url = pickLinkField(fields.CTA1URL, fields['CTA 1 URL']);
  const cta2Url = pickLinkField(fields.CTA2URL, fields['CTA 2 URL']);

  const ctas: BannerCtaConfig[] = [
    {
      url: cta1Url,
      bgColor: fields.CTA1BackgroundColor?.value || fields['CTA 1 Background Color']?.value,
      textColor: fields.CTA1TextColor?.value || fields['CTA 1 Text Color']?.value,
    },
    ...(cta2Url?.value?.href
      ? [
        {
          url: cta2Url,
          bgColor: fields.CTA2BackgroundColor?.value || fields['CTA 2 Background Color']?.value,
          textColor: fields.CTA2TextColor?.value || fields['CTA 2 Text Color']?.value,
        },
      ]
      : []),
  ];

  return {
    title: fields.Title,
    titleTag: resolveHeadingTag(fields.TitleTag, defaultHeadingTag),
    description: fields.Description,
    desktopImage: pickImageField(fields.DesktopImage, fields['Desktop Image']),
    mobileImage: pickImageField(fields.MobileImage, fields['Mobile Image']),
    icon: fields.Icon,
    ctas,
    backLabel: pickTextField(fields.CTA1Label, fields['CTA 1 Label']),
    overlayBgColor:
      fields.OverplayBackgroundColor?.value ||
      fields.OverlayBackgroundColor?.value ||
      fields['Overlay Background Color']?.value ||
      undefined,
    textColor: fields.TextColor?.value || fields['Text Color']?.value || undefined,
    alignment: resolveContentAlignment(fields.ContentAlignment ?? fields['Content Alignment']),
    videoScript: fields.VideoScript?.value || fields['Video Script']?.value || undefined,
    htmlId: fields.HTMLID?.value || undefined,
  };
};

const BannerMedia = ({
  desktopImage,
  mobileImage,
  isEditing,
  imageClassName = 'w-full h-auto object-cover sm:rounded-[var(--common-radius-card)]',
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
        <div className={showMobile ? 'hidden sm:block w-full' : 'block w-full'}>
          <ContentSdkImage
            field={desktopImage}
            className={imageClassName}
            {...getImageDimensions(desktopImage, 1920, 500)}
          />
        </div>
      )}
      {showMobile && mobileImage && (
        <div className={showDesktop ? 'block sm:hidden w-full' : 'block w-full'}>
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

const BannerCtaButtons = ({
  ctas,
  isEditing,
  wrapperClassName = 'mt-4 flex flex-col sm:flex-row flex-wrap gap-4',
}: {
  ctas: BannerCtaConfig[];
  isEditing: boolean;
  wrapperClassName?: string;
}): JSX.Element | null => {
  const visibleCtas = ctas.filter((c) => isEditing || Boolean(c.url?.value?.href));
  if (visibleCtas.length === 0) return null;

  const baseClasses =
    'inline-flex items-center justify-center font-bold transition-colors ' +
    'rounded-[var(--common-radius-button)] px-[30px] py-2.5 min-w-[170px] w-fit text-sm md:text-base ' +
    'bg-[var(--common-color-primary)] text-[var(--common-color-primary-fg)] ' +
    'hover:bg-[var(--common-color-primary-hover)]';

  return (
    <div className={wrapperClassName}>
      {visibleCtas.map((cta, index) => {
        if (!cta.url) return null;
        const inlineStyle: React.CSSProperties = {
          ...(cta.bgColor ? { backgroundColor: cta.bgColor } : {}),
          ...(cta.textColor ? { color: cta.textColor } : {}),
        };

        return (
          <ContentSdkLink
            key={index}
            field={cta.url}
            className={baseClasses}
            style={Object.keys(inlineStyle).length > 0 ? inlineStyle : undefined}
          />
        );
      })}
    </div>
  );
};

const alignmentContainerClass: Record<ContentAlignment, string> = {
  left: 'justify-start',
  center: 'justify-center',
  right: 'justify-end',
};

const overlayRadiusClass: Record<ContentAlignment, string> = {
  left: 'sm:rounded-[5px_5px_50px_5px]',
  center: 'sm:rounded-[5px_5px_50px_5px]',
  right: 'sm:rounded-[5px_5px_5px_50px]',
};

const EmptyDatasourceFallback = ({
  page,
  params,
  isEditing,
}: {
  page: CommonBannerProps['page'];
  params: CommonBannerProps['params'];
  isEditing: boolean;
}): JSX.Element => {
  if (!isEditing) return <></>;
  return (
    <SiteThemeWrapper siteName={page?.siteName} className={`common-banner ${params?.styles || ''}`}>
      <div className="p-6 border border-dashed border-[var(--common-color-border)] rounded-[var(--common-radius-card-sm)] text-[var(--common-color-text-muted)] text-sm">
        CommonBanner: Please assign a datasource item.
      </div>
    </SiteThemeWrapper>
  );
};

const extractIframeSrc = (raw?: string): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const match = trimmed.match(/src=["']([^"']+)["']/i);
  return match?.[1] ?? null;
};

const BackArrowIcon = (): JSX.Element => (
  <svg
    width="14"
    height="13"
    viewBox="0 0 14 13"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path d="M3.41498 7.48841L7.36498 11.3453C7.54713 11.5294 7.64793 11.7761 7.64565 12.0321C7.64337 12.2881 7.5382 12.533 7.3528 12.714C7.16739 12.895 6.91657 12.9977 6.65438 13C6.39218 13.0022 6.13958 12.9038 5.95098 12.7259L0.293977 7.20232C0.200792 7.11186 0.126843 7.00429 0.0763813 6.88582C0.0259195 6.76735 -5.76182e-05 6.64031 -5.76069e-05 6.512C-5.75957e-05 6.38369 0.0259196 6.25664 0.0763813 6.13817C0.126843 6.0197 0.200792 5.91214 0.293977 5.82167L5.95098 0.298087C6.04322 0.204829 6.15357 0.130445 6.27557 0.0792716C6.39758 0.0280984 6.5288 0.00116283 6.66158 3.65517e-05C6.79436 -0.00109068 6.92604 0.0236143 7.04893 0.0727094C7.17183 0.121805 7.28348 0.194307 7.37737 0.285985C7.47126 0.377663 7.54552 0.486681 7.5958 0.606679C7.64608 0.726677 7.67138 0.855252 7.67023 0.9849C7.66907 1.11455 7.64149 1.24267 7.58908 1.3618C7.53667 1.48093 7.46049 1.58867 7.36498 1.67874L3.41498 5.53558L13.001 5.53558C13.2662 5.53558 13.5205 5.63845 13.7081 5.82157C13.8956 6.00468 14.001 6.25304 14.001 6.512C14.001 6.77096 13.8956 7.01932 13.7081 7.20243C13.5205 7.38554 13.2662 7.48841 13.001 7.48841L3.41498 7.48841Z" />
  </svg>
);

export const WithoutVideo = (props: CommonBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-banner relative mx-auto ${params?.styles || ''}`}
      id={data.htmlId || params?.RenderingIdentifier}
    >
      <div className="relative w-full min-h-[260px] sm:min-h-[380px] bg-[var(--common-color-surface-alt)]">
        <BannerMedia
          desktopImage={data.desktopImage}
          mobileImage={data.mobileImage}
          isEditing={isEditing}
        />

        <div
          className={`sm:absolute sm:inset-y-0 sm:my-auto sm:h-max w-full flex sm:px-10 ${alignmentContainerClass[data.alignment]}`}
        >
          <div
            className={`w-full sm:w-1/2 lg:w-5/12 p-7 sm:p-6 bg-[var(--common-color-overlay-bg)] ${overlayRadiusClass[data.alignment]}`}
            style={data.overlayBgColor ? { backgroundColor: data.overlayBgColor } : undefined}
          >
            {(data.title?.value || isEditing) && (
              <ContentSdkText
                field={data.title}
                tag={data.titleTag}
                className="text-[32px] leading-[40px] md:text-[40px] md:leading-[47px] font-bold text-[var(--common-color-title)] mb-3 block"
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
            <BannerCtaButtons ctas={data.ctas} isEditing={isEditing} />
          </div>
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const WithoutVideoAndCTAs = (props: CommonBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-banner relative mx-auto ${params?.styles || ''}`}
      id={data.htmlId || params?.RenderingIdentifier}
    >
      <div className="relative w-full min-h-[260px] sm:min-h-[380px] bg-[var(--common-color-surface-alt)]">
        <BannerMedia
          desktopImage={data.desktopImage}
          mobileImage={data.mobileImage}
          isEditing={isEditing}
        />

        <div
          className={`sm:absolute sm:inset-y-0 sm:my-auto sm:h-max w-full flex sm:px-10 ${alignmentContainerClass[data.alignment]}`}
        >
          <div
            className={`w-full sm:w-7/12 xl:w-5/12 p-7 sm:p-6 bg-[var(--common-color-overlay-bg)] ${overlayRadiusClass[data.alignment]}`}
            style={data.overlayBgColor ? { backgroundColor: data.overlayBgColor } : undefined}
          >
            {(data.title?.value || isEditing) && (
              <ContentSdkText
                field={data.title}
                tag={data.titleTag}
                className="text-[32px] leading-[40px] md:text-[40px] md:leading-[47px] font-bold text-[var(--common-color-title)] mb-2 block"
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
      </div>
    </SiteThemeWrapper>
  );
};

export const WithVideo = (props: CommonBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields);
  const iframeSrc = extractIframeSrc(data.videoScript);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-banner common-banner--with-video relative mx-auto ${params?.styles || ''}`}
      id={data.htmlId || params?.RenderingIdentifier}
    >
      <div className="relative w-full">
        <BannerMedia
          desktopImage={data.desktopImage}
          mobileImage={data.mobileImage}
          isEditing={isEditing}
        />

        <div className="sm:absolute sm:inset-y-0 sm:my-auto sm:h-max w-full flex flex-col lg:flex-row items-center justify-between gap-6 sm:px-10 bg-[var(--common-color-surface)] sm:bg-transparent">
          <div
            className={`w-full lg:w-5/12 p-7 sm:p-6 bg-[var(--common-color-overlay-bg)] ${overlayRadiusClass[data.alignment]}`}
            style={data.overlayBgColor ? { backgroundColor: data.overlayBgColor } : undefined}
          >
            {(data.title?.value || isEditing) && (
              <ContentSdkText
                field={data.title}
                tag={data.titleTag}
                className="text-[32px] leading-[40px] md:text-[40px] md:leading-[47px] font-bold text-[var(--common-color-title)] mb-4 block"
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

          {(iframeSrc || data.videoScript || isEditing) && (
            <div className="w-full lg:w-5/12 aspect-video rounded-[var(--common-radius-card-sm)] overflow-hidden bg-black/80">
              {iframeSrc ? (
                <iframe
                  src={iframeSrc}
                  title={data.title?.value || 'Banner video'}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : data.videoScript ? (
                <div
                  className="w-full h-full"
                  dangerouslySetInnerHTML={{ __html: data.videoScript }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/70 text-sm">
                  Video embed placeholder
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const WithIcon = (props: CommonBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-banner relative mx-auto ${params?.styles || ''}`}
      id={data.htmlId || params?.RenderingIdentifier}
    >
      <div className="relative w-full min-h-[260px] sm:min-h-[380px] bg-[var(--common-color-surface-alt)]">
        <BannerMedia
          desktopImage={data.desktopImage}
          mobileImage={data.mobileImage}
          isEditing={isEditing}
        />

        <div
          className={`sm:absolute sm:inset-y-0 sm:my-auto sm:h-max w-full flex sm:px-10 ${alignmentContainerClass[data.alignment]}`}
        >
          <div
            className={`w-full sm:w-1/2 xl:w-4/12 p-7 sm:p-6 bg-[var(--common-color-overlay-bg)] ${overlayRadiusClass[data.alignment]}`}
            style={data.overlayBgColor ? { backgroundColor: data.overlayBgColor } : undefined}
          >
            {(hasMediaSrc(data.icon) || isEditing) && data.icon && (
              <div className="mb-3">
                <ContentSdkImage
                  field={data.icon}
                  className="h-10 w-auto object-contain"
                  {...getImageDimensions(data.icon, 64, 64)}
                />
              </div>
            )}
            {(data.title?.value || isEditing) && (
              <ContentSdkText
                field={data.title}
                tag={data.titleTag}
                className="text-[32px] leading-[40px] md:text-[40px] md:leading-[47px] font-bold text-[var(--common-color-title)] mb-3 block"
                style={data.textColor ? { color: data.textColor } : undefined}
              />
            )}
            {(data.description?.value || isEditing) && (
              <ContentSdkRichText
                field={data.description}
                className="text-base leading-6 text-[var(--common-color-text)] mb-3"
                style={data.textColor ? { color: data.textColor } : undefined}
              />
            )}
            <BannerCtaButtons ctas={data.ctas} isEditing={isEditing} />
          </div>
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const CategoryBanner = (props: CommonBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields);
  const backCta = data.ctas[0];
  const hasBackLink = Boolean(backCta?.url?.value?.href);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-banner common-banner--category relative mx-auto ${params?.styles || ''}`}
      id={data.htmlId || params?.RenderingIdentifier}
    >
      <div className="relative w-full">
        <BannerMedia
          desktopImage={data.desktopImage}
          mobileImage={data.mobileImage}
          isEditing={isEditing}
        />

        <div className="absolute inset-y-0 my-auto h-max w-full flex justify-start px-6 sm:px-10">
          <div
            className="w-full sm:w-1/2 xl:w-4/12 p-6 flex flex-col gap-3 rounded-[var(--common-radius-card-sm)]"
            style={data.overlayBgColor ? { backgroundColor: data.overlayBgColor } : undefined}
          >
            {(hasBackLink || data.backLabel?.value || isEditing) && (
              <div>
                {hasBackLink && backCta?.url ? (
                  <ContentSdkLink
                    field={backCta.url}
                    className="inline-flex items-center gap-3 text-base font-medium text-white hover:underline px-2 py-1 rounded"
                    style={{
                      ...(backCta.bgColor ? { backgroundColor: backCta.bgColor } : {}),
                      ...(backCta.textColor ? { color: backCta.textColor } : {}),
                    }}
                  >
                    <BackArrowIcon />
                    <ContentSdkText field={data.backLabel} />
                  </ContentSdkLink>
                ) : (
                  <button
                    type="button"
                    onClick={() => window.history.back()}
                    className="inline-flex items-center gap-3 text-base font-medium text-white hover:underline px-2 py-1 rounded bg-transparent border-0 cursor-pointer"
                    style={{
                      ...(backCta?.bgColor ? { backgroundColor: backCta.bgColor } : {}),
                      ...(backCta?.textColor ? { color: backCta.textColor } : {}),
                    }}
                  >
                    <BackArrowIcon />
                    <ContentSdkText field={data.backLabel} />
                  </button>
                )}
              </div>
            )}

            {(data.title?.value || isEditing) && (
              <ContentSdkText
                field={data.title}
                tag={data.titleTag}
                className="text-[32px] leading-[42px] md:text-[48px] md:leading-[56px] font-bold text-white block"
                style={data.textColor ? { color: data.textColor } : undefined}
              />
            )}
            {(data.description?.value || isEditing) && (
              <ContentSdkRichText
                field={data.description}
                className="text-base leading-6 text-white/90"
                style={data.textColor ? { color: data.textColor } : undefined}
              />
            )}
          </div>
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const Default = (props: CommonBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const sxaStyles = params?.styles || '';
  if (sxaStyles.includes('banner-with-video')) return <WithVideo {...props} />;
  if (sxaStyles.includes('banner-blog-category')) return <CategoryBanner {...props} />;
  if (sxaStyles.includes('banner-without-buttons')) return <WithoutVideoAndCTAs {...props} />;

  return <WithoutVideo {...props} />;
};


/**
 * HKSTP Variant: Clean Hero Banner with anchor links & 3D spheres video
 */
export const HkstpHero = (props: CommonBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h1');
  const videoSrc = data.videoScript?.trim() || '/sites/hkstp/media/programmes/programmes.mp4';

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-banner common-banner--hkstp-hero ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier}
    >
      <div className="hkstp-hero-inner">
        <div className="hkstp-hero-media">
          {videoSrc && (
            <video
              className="hkstp-hero-video"
              src={videoSrc}
              playsInline
              autoPlay
              loop
              muted
              aria-hidden="true"
            />
          )}
        </div>
        <div className="hkstp-hero-content">
          {(data.title?.value || isEditing) && (
            <ContentSdkText field={data.title} tag={data.titleTag} className="hkstp-hero-title" />
          )}
          {(data.description?.value || isEditing) && (
            <ContentSdkRichText field={data.description} className="hkstp-hero-desc" />
          )}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

/**
 * HKSTP Variant: Split 50/50 Hero Banner (Title + Description left, full-bleed Image right)
 */
export const HkstpSplitHero = (props: CommonBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const data = normalizeFields(fields, 'h1');

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-banner common-banner--hkstp-split-hero ${params?.styles || ''}`.trim()}
      id={data.htmlId || params?.RenderingIdentifier}
    >
      <div className="hkstp-split-hero-inner">
        <div className="hkstp-split-hero-content">
          {(data.title?.value || isEditing) && (
            <ContentSdkText field={data.title} tag={data.titleTag} className="hkstp-split-hero-title" />
          )}
          {(data.description?.value || isEditing) && (
            <ContentSdkRichText field={data.description} className="hkstp-split-hero-desc" />
          )}
        </div>
        <div className="hkstp-split-hero-media">
          {(data.desktopImage?.value?.src || isEditing) && (
            <ContentSdkImage field={data.desktopImage} className="hkstp-split-hero-img" />
          )}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};
