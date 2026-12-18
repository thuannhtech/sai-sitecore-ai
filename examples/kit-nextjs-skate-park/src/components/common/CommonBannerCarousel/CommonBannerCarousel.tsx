'use client';

import React, { JSX, useEffect, useState } from 'react';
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
import './CommonBannerCarousel.css';

export interface BannerSlideItem {
  id?: string;
  fields?: {
    SlideDesktopImage?: ImageField;
    SlideMobileImage?: ImageField;
    SlideTitle?: Field<string>;
    SlideDescription?: RichTextField;
    CTAURL?: LinkField;
    CTABackgroundColor?: Field<string>;
    CTATextColor?: Field<string>;
  };
}

export interface GraphQlJsonField<T> {
  jsonValue?: T;
}

export interface GraphQlBannerSlide {
  id?: string;
  slideDesktopImage?: GraphQlJsonField<ImageField>;
  slideMobileImage?: GraphQlJsonField<ImageField>;
  slideTitle?: GraphQlJsonField<Field<string>>;
  slideDescription?: GraphQlJsonField<RichTextField>;
  ctaUrl?: GraphQlJsonField<LinkField>;
  ctaBackgroundColor?: GraphQlJsonField<Field<string>>;
  ctaTextColor?: GraphQlJsonField<Field<string>>;
}

export interface CommonBannerCarouselFields {
  Slides?: BannerSlideItem[];
  children?: BannerSlideItem[];
  HTMLID?: Field<string>;
  data?: {
    datasource?: {
      htmlId?: GraphQlJsonField<Field<string>>;
      children?: {
        results?: GraphQlBannerSlide[];
      };
    };
  };
  [key: string]: unknown;
}

export type CommonBannerCarouselProps = ComponentProps & {
  fields?: CommonBannerCarouselFields;
};

const resolveSlides = (fields?: CommonBannerCarouselFields): BannerSlideItem[] => {
  if (!fields) return [];

  const gqlResults = fields.data?.datasource?.children?.results;
  if (Array.isArray(gqlResults) && gqlResults.length > 0) {
    return gqlResults.map((item) => ({
      id: item.id,
      fields: {
        SlideDesktopImage: item.slideDesktopImage?.jsonValue,
        SlideMobileImage: item.slideMobileImage?.jsonValue,
        SlideTitle: item.slideTitle?.jsonValue,
        SlideDescription: item.slideDescription?.jsonValue,
        CTAURL: item.ctaUrl?.jsonValue,
        CTABackgroundColor: item.ctaBackgroundColor?.jsonValue,
        CTATextColor: item.ctaTextColor?.jsonValue,
      },
    }));
  }

  if (Array.isArray(fields.Slides) && fields.Slides.length > 0) return fields.Slides;
  if (Array.isArray(fields.children) && fields.children.length > 0) return fields.children;
  return [];
};

const EmptyDatasourceFallback = ({
  page,
  params,
  isEditing,
}: {
  page: CommonBannerCarouselProps['page'];
  params: CommonBannerCarouselProps['params'];
  isEditing: boolean;
}): JSX.Element => {
  if (!isEditing) return <></>;
  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-banner-carousel ${params?.styles || ''}`}
    >
      <div className="p-6 border border-dashed border-[var(--common-color-border)] rounded-[var(--common-radius-card-sm)] text-[var(--common-color-text-muted)] text-sm">
        CommonBannerCarousel: Please assign a datasource item with slides.
      </div>
    </SiteThemeWrapper>
  );
};

const SlideContent = ({
  slide,
  isEditing,
}: {
  slide: BannerSlideItem;
  isEditing: boolean;
}): JSX.Element => {
  const desktopImg = slide.fields?.SlideDesktopImage;
  const mobileImg = slide.fields?.SlideMobileImage;
  const title = slide.fields?.SlideTitle;
  const description = slide.fields?.SlideDescription;
  const ctaUrl = slide.fields?.CTAURL;
  const ctaBg = slide.fields?.CTABackgroundColor?.value;
  const ctaText = slide.fields?.CTATextColor?.value;

  const hasDesktop = Boolean(desktopImg?.value?.src) || isEditing;
  const hasMobile = Boolean(mobileImg?.value?.src);
  const hasOverlay = Boolean(title?.value || description?.value || ctaUrl?.value?.href || isEditing);

  return (
    <div className="relative w-full">
      {hasDesktop && desktopImg && (
        <div className={hasMobile ? 'hidden sm:block w-full' : 'block w-full'}>
          <ContentSdkImage
            field={desktopImg}
            className="w-full h-auto object-cover"
            {...getImageDimensions(desktopImg, 1920, 500)}
          />
        </div>
      )}
      {hasMobile && mobileImg && (
        <div className={hasDesktop ? 'block sm:hidden w-full' : 'block w-full'}>
          <ContentSdkImage
            field={mobileImg}
            className="w-full h-auto object-cover"
            {...getImageDimensions(mobileImg, 640, 640)}
          />
        </div>
      )}

      {hasOverlay && (
        <div className="sm:absolute sm:inset-y-0 sm:left-0 sm:my-auto sm:h-max w-full sm:max-w-xl sm:ml-10 p-6 bg-[var(--common-color-overlay-bg)] sm:rounded-[var(--common-radius-card-sm)]">
          {(title?.value || isEditing) && (
            <ContentSdkText
              field={title}
              tag="h2"
              className="text-2xl md:text-4xl font-bold text-[var(--common-color-title)] mb-3 block"
            />
          )}
          {(description?.value || isEditing) && (
            <ContentSdkRichText
              field={description}
              className="text-base leading-6 text-[var(--common-color-text)] mb-4"
            />
          )}
          {(ctaUrl?.value?.href || isEditing) && ctaUrl && (
            <ContentSdkLink
              field={ctaUrl}
              className="inline-flex items-center justify-center font-bold rounded-[var(--common-radius-button)] px-7 py-2.5 min-w-[160px] text-sm md:text-base bg-[var(--common-color-primary)] text-[var(--common-color-primary-fg)] hover:bg-[var(--common-color-primary-hover)] transition-colors"
              style={{
                ...(ctaBg ? { backgroundColor: ctaBg } : {}),
                ...(ctaText ? { color: ctaText } : {}),
              }}
            />
          )}
        </div>
      )}
    </div>
  );
};

const CarouselView = ({
  props,
  showAutoplayControls,
}: {
  props: CommonBannerCarouselProps;
  showAutoplayControls: boolean;
}): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const slides = resolveSlides(fields);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(showAutoplayControls);

  useEffect(() => {
    if (!isPlaying || isEditing || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPlaying, isEditing, slides.length]);

  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  if (slides.length === 0) {
    if (!isEditing) return <></>;
    return (
      <SiteThemeWrapper
        siteName={page?.siteName}
        className={`common-banner-carousel ${params?.styles || ''}`}
      >
        <div className="p-6 border border-dashed border-[var(--common-color-border)] rounded-[var(--common-radius-card-sm)] text-[var(--common-color-text-muted)] text-sm">
          CommonBannerCarousel: No slides found. Add child slide items or assign Slides.
        </div>
      </SiteThemeWrapper>
    );
  }

  const safeIndex = activeIndex % slides.length;
  const currentSlide = slides[safeIndex];

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  const htmlId =
    fields.data?.datasource?.htmlId?.jsonValue?.value ||
    fields.HTMLID?.value ||
    params?.RenderingIdentifier;

  if (isEditing) {
    return (
      <SiteThemeWrapper
        siteName={page?.siteName}
        className={`common-banner-carousel common-banner-carousel--editing relative w-full mb-6 space-y-6 ${params?.styles || ''}`}
        id={htmlId}
      >
        {slides.map((slide, idx) => (
          <div
            key={slide.id || idx}
            className="border border-dashed border-[var(--common-color-border)] rounded-[var(--common-radius-card-sm)] overflow-hidden"
          >
            <div className="px-4 py-1.5 text-xs font-semibold bg-[var(--common-color-surface)] text-[var(--common-color-text-muted)] border-b border-[var(--common-color-border)]">
              Slide {idx + 1}
            </div>
            <SlideContent slide={slide} isEditing />
          </div>
        ))}
      </SiteThemeWrapper>
    );
  }

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-banner-carousel relative w-full overflow-hidden mb-6 ${params?.styles || ''}`}
      id={htmlId}
    >
      <div className="relative w-full rounded-[12px] overflow-hidden">
        <SlideContent slide={currentSlide} isEditing={isEditing} />

        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={goPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/45 text-white hover:bg-black/70 flex items-center justify-center border-0 cursor-pointer transition-colors"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={goNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/45 text-white hover:bg-black/70 flex items-center justify-center border-0 cursor-pointer transition-colors"
            >
              ›
            </button>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-4 mt-5">
          <div className="flex items-center gap-2">
            {slides.map((slide, idx) => (
              <button
                key={slide.id || idx}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1 w-12 sm:w-[100px] rounded-[12px] transition-all border-0 cursor-pointer ${
                  idx === safeIndex
                    ? 'bg-[var(--common-color-primary)]'
                    : 'bg-[var(--common-color-border)]'
                }`}
              />
            ))}
          </div>
          {showAutoplayControls && (
            <button
              type="button"
              aria-label={isPlaying ? 'Pause autoplay' : 'Play autoplay'}
              onClick={() => setIsPlaying((prev) => !prev)}
              className="text-xs font-semibold px-6 py-1.5 rounded-[40px] bg-[var(--common-color-primary)] text-[var(--common-color-primary-fg)] hover:bg-[var(--common-color-primary-hover)] cursor-pointer border-0"
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
          )}
        </div>
      )}
    </SiteThemeWrapper>
  );
};

export const Standard = (props: CommonBannerCarouselProps): JSX.Element => (
  <CarouselView props={props} showAutoplayControls={false} />
);

export const WithAutoplayControls = (props: CommonBannerCarouselProps): JSX.Element => (
  <CarouselView props={props} showAutoplayControls />
);

export const Default = (props: CommonBannerCarouselProps): JSX.Element => {
  const sxaStyles = props.params?.styles || '';
  if (sxaStyles.includes('autoplay') || sxaStyles.includes('hk')) {
    return <WithAutoplayControls {...props} />;
  }
  return <Standard {...props} />;
};
