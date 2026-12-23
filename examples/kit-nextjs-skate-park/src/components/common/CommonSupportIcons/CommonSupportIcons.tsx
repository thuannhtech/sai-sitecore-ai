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
import './CommonSupportIcons.css';

export interface SupportIconItem {
  id?: string;
  fields?: {
    Icon?: ImageField;
    Title?: Field<string>;
    Description?: RichTextField;
    'CTA 1'?: LinkField;
    CTA1?: LinkField;
    'CTA 2'?: LinkField;
    CTA2?: LinkField;
    URL?: LinkField;
    Remark?: Field<string>;
    HTMLID?: Field<string>;
  };
}

export interface CommonSupportIconsFields {
  IconList?: SupportIconItem[];
  children?: SupportIconItem[];
  HTMLID?: Field<string>;
  [key: string]: unknown;
}

export type CommonSupportIconsProps = ComponentProps & {
  fields?: CommonSupportIconsFields;
};

const resolveIcons = (fields: CommonSupportIconsFields): SupportIconItem[] => {
  const shared = Array.isArray(fields.IconList) ? fields.IconList : [];
  const children = Array.isArray(fields.children) ? fields.children : [];
  return [...shared, ...children];
};

const resolvePrimaryLink = (item: SupportIconItem): LinkField | undefined =>
  item.fields?.['CTA 1'] || item.fields?.CTA1 || item.fields?.URL;

const resolveSecondaryLink = (item: SupportIconItem): LinkField | undefined =>
  item.fields?.['CTA 2'] || item.fields?.CTA2;

const EmptyDatasourceFallback = ({
  page,
  params,
  isEditing,
}: {
  page: CommonSupportIconsProps['page'];
  params: CommonSupportIconsProps['params'];
  isEditing: boolean;
}): JSX.Element => {
  if (!isEditing) return <></>;
  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-support-icons ${params?.styles || ''}`}
    >
      <div className="p-6 border border-dashed border-[var(--common-color-border)] rounded-[var(--common-radius-card-sm)] text-[var(--common-color-text-muted)] text-sm">
        CommonSupportIcons: Please assign a datasource item.
      </div>
    </SiteThemeWrapper>
  );
};

const renderLinkCardGrid = ({
  props,
  limit,
  gridClassName,
  wrapperClass,
  cardClass,
  titleTag,
}: {
  props: CommonSupportIconsProps;
  limit: number;
  gridClassName: string;
  wrapperClass: string;
  cardClass: string;
  titleTag: 'h4' | 'div';
}): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const icons = resolveIcons(fields).slice(0, limit);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-support-icons w-full py-8 px-4 ${params?.styles || ''}`}
      id={fields.HTMLID?.value || params?.RenderingIdentifier}
    >
      <div className={wrapperClass}>
        <div className={`grid gap-6 ${gridClassName}`}>
          {icons.map((item, idx) => {
            const cta = resolvePrimaryLink(item);
            const hasLink = Boolean(cta?.value?.href);
            const content = (
              <div className={`${cardClass}__content`}>
                {(item.fields?.Icon?.value?.src || isEditing) && item.fields?.Icon && (
                  <div className={`${cardClass}__icon ${cardClass}__icon--ink`}>
                    <ContentSdkImage
                      field={item.fields.Icon}
                      className="img-fluid mx-auto icon-img"
                      {...getImageDimensions(item.fields.Icon, 40, 40)}
                    />
                  </div>
                )}
                {(item.fields?.Title?.value || isEditing) && (
                  <ContentSdkText
                    field={item.fields?.Title}
                    tag={titleTag}
                    className={`${cardClass}__main-content`}
                  />
                )}
                {(item.fields?.Description?.value || isEditing) && item.fields?.Description && (
                  <ContentSdkRichText
                    field={item.fields.Description}
                    className={`${cardClass}__sub-content`}
                  />
                )}
              </div>
            );

            return (
              <div key={item.id || idx} className={cardClass}>
                {hasLink && cta ? (
                  <ContentSdkLink field={cta} className={`${cardClass}__link`}>
                    {content}
                  </ContentSdkLink>
                ) : (
                  <div className={`${cardClass}__link`}>{content}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const SupportFourBlocks = (props: CommonSupportIconsProps): JSX.Element =>
  renderLinkCardGrid({
    props,
    limit: 4,
    gridClassName: 'grid-cols-2 lg:grid-cols-4',
    wrapperClass: 'cxa-warranty-repair-component',
    cardClass: 'warranty-repair',
    titleTag: 'h4',
  });

export const SupportThreeBlocks = (props: CommonSupportIconsProps): JSX.Element =>
  renderLinkCardGrid({
    props,
    limit: 3,
    gridClassName: 'grid-cols-2 lg:grid-cols-3',
    wrapperClass: 'cxa-genuine-recycling-component',
    cardClass: 'genuine-recycling',
    titleTag: 'div',
  });

export const SupportTwoBlocks = (props: CommonSupportIconsProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const icons = resolveIcons(fields).slice(0, 2);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-support-icons w-full py-8 px-4 ${params?.styles || ''}`}
      id={fields.HTMLID?.value || params?.RenderingIdentifier}
    >
      <div className="cxa-customer-service-component">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 service-row">
          {icons.map((item, idx) => {
            const cta1 = resolvePrimaryLink(item);
            const cta2 = resolveSecondaryLink(item);
            return (
              <div key={item.id || idx} className="service-row__item">
                <div className="customer-service">
                  <div className="customer-service__content">
                    <div className="customer-service__content--header">
                      {(item.fields?.Icon?.value?.src || isEditing) && item.fields?.Icon && (
                        <div className="customer-service__icon customer-service__icon--ink">
                          <ContentSdkImage
                            field={item.fields.Icon}
                            className="img-fluid mx-auto icon-img"
                            {...getImageDimensions(item.fields.Icon, 40, 40)}
                          />
                        </div>
                      )}
                      <div className="content-title">
                        {(item.fields?.Title?.value || isEditing) && (
                          <ContentSdkText
                            field={item.fields?.Title}
                            tag="h3"
                            className="customer-service__main-content"
                          />
                        )}
                        {(item.fields?.Description?.value || isEditing) && item.fields?.Description && (
                          <ContentSdkRichText
                            field={item.fields.Description}
                            className="customer-service__sub-content"
                          />
                        )}
                      </div>
                    </div>
                    <div className="customer-service__body">
                      {cta1?.value?.href && (
                        <ContentSdkLink field={cta1} className="customer-service__body--btn-border" />
                      )}
                      {cta2?.value?.href && (
                        <ContentSdkLink field={cta2} className="customer-service__body--link" />
                      )}
                      {(item.fields?.Remark?.value || isEditing) && (
                        <ContentSdkText
                          field={item.fields?.Remark}
                          tag="span"
                          className="customer-service__body--note"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const SupportTwoBlocksWithoutCTA = (props: CommonSupportIconsProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const icons = resolveIcons(fields).slice(0, 2);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-support-icons w-full py-8 px-4 ${params?.styles || ''}`}
      id={fields.HTMLID?.value || params?.RenderingIdentifier}
    >
      <div className="cxa-service-support-component">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {icons.map((item, idx) => {
            const cta = resolvePrimaryLink(item);
            const hasLink = Boolean(cta?.value?.href);
            const content = (
              <div className="service-support__content">
                {(item.fields?.Icon?.value?.src || isEditing) && item.fields?.Icon && (
                  <div className="service-support__icon service-support__icon--ink">
                    <ContentSdkImage
                      field={item.fields.Icon}
                      className="img-fluid mx-auto icon-img"
                      {...getImageDimensions(item.fields.Icon, 40, 40)}
                    />
                  </div>
                )}
                {(item.fields?.Title?.value || isEditing) && (
                  <ContentSdkText
                    field={item.fields?.Title}
                    tag="div"
                    className="service-support__main-content"
                  />
                )}
                {(item.fields?.Description?.value || isEditing) && item.fields?.Description && (
                  <ContentSdkRichText
                    field={item.fields.Description}
                    className="service-support__sub-content"
                  />
                )}
              </div>
            );

            return (
              <div key={item.id || idx}>
                {hasLink && cta ? (
                  <ContentSdkLink field={cta} className="service-support">
                    {content}
                  </ContentSdkLink>
                ) : (
                  <div className="service-support">{content}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const Default = (props: CommonSupportIconsProps): JSX.Element => (
  <SupportFourBlocks {...props} />
);
