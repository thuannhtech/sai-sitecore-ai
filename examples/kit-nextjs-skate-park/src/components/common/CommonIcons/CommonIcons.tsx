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
import './CommonIcons.css';

export interface CommonIconItem {
  id?: string;
  fields?: {
    Icon?: ImageField;
    Title?: Field<string>;
    Description?: RichTextField;
    URL?: LinkField;
    'CTA 1'?: LinkField;
    CTA1?: LinkField;
    'CTA 2'?: LinkField;
    CTA2?: LinkField;
    Remark?: Field<string>;
    HTMLID?: Field<string>;
  };
}

export interface CommonIconsFields {
  Title?: Field<string>;
  IconList?: CommonIconItem[];
  children?: CommonIconItem[];
  HTMLID?: Field<string>;
  [key: string]: unknown;
}

export type CommonIconsProps = ComponentProps & {
  fields?: CommonIconsFields;
};

const resolveIcons = (fields: CommonIconsFields): CommonIconItem[] => {
  const shared = Array.isArray(fields.IconList) ? fields.IconList : [];
  const children = Array.isArray(fields.children) ? fields.children : [];
  return [...shared, ...children];
};

const EmptyDatasourceFallback = ({
  page,
  params,
  isEditing,
}: {
  page: CommonIconsProps['page'];
  params: CommonIconsProps['params'];
  isEditing: boolean;
}): JSX.Element => {
  if (!isEditing) return <></>;
  return (
    <SiteThemeWrapper siteName={page?.siteName} className={`common-icons ${params?.styles || ''}`}>
      <div className="p-6 border border-dashed border-[var(--common-color-border)] rounded-[var(--common-radius-card-sm)] text-[var(--common-color-text-muted)] text-sm">
        CommonIcons: Please assign a datasource item.
      </div>
    </SiteThemeWrapper>
  );
};

const resolvePrimaryLink = (item: CommonIconItem): LinkField | undefined =>
  item.fields?.['CTA 1'] || item.fields?.CTA1 || item.fields?.URL;

const resolveSecondaryLink = (item: CommonIconItem): LinkField | undefined =>
  item.fields?.['CTA 2'] || item.fields?.CTA2;

const IconCard = ({
  item,
  isEditing,
  showDescription = true,
  variant = 'four',
}: {
  item: CommonIconItem;
  isEditing: boolean;
  showDescription?: boolean;
  variant?: 'three' | 'four' | 'five';
}): JSX.Element => {
  const iconField = item.fields?.Icon;
  const titleField = item.fields?.Title;
  const descField = item.fields?.Description;
  const urlField = resolvePrimaryLink(item);
  const hasLink = Boolean(urlField?.value?.href);

  const imgClass =
    variant === 'four'
      ? 'h-[128px] lg:h-[178px] w-auto object-scale-down mb-8 mx-auto'
      : 'h-[60px] w-auto object-scale-down mb-6 mx-auto';

  const titleClass =
    variant === 'five'
      ? 'text-base leading-6 font-normal text-[var(--common-color-title)] text-center block'
      : 'text-[18px] leading-[26px] font-bold text-[var(--common-color-title)] text-center mb-3 block';

  const innerContent = (
    <>
      {(iconField?.value?.src || isEditing) && iconField && (
        <div className="flex justify-center">
          <ContentSdkImage
            field={iconField}
            className={imgClass}
            {...getImageDimensions(iconField, variant === 'four' ? 180 : 80, variant === 'four' ? 180 : 80)}
          />
        </div>
      )}
      {(titleField?.value || isEditing) && (
        <ContentSdkText field={titleField} tag="h3" className={titleClass} />
      )}
    </>
  );

  return (
    <div
      id={item.fields?.HTMLID?.value || undefined}
      className="flex flex-col items-center text-center py-6 px-5 lg:px-10 rounded-[var(--common-radius-card-sm)] transition-colors hover:bg-[var(--common-color-surface)]"
    >
      {hasLink && urlField ? (
        <ContentSdkLink
          field={urlField}
          className="flex flex-col items-center text-center no-underline hover:text-[var(--common-color-primary)]"
        >
          {innerContent}
        </ContentSdkLink>
      ) : (
        <div className="flex flex-col items-center text-center">{innerContent}</div>
      )}
      {showDescription && (descField?.value || isEditing) && descField && (
        <ContentSdkRichText
          field={descField}
          className="text-base leading-6 text-[var(--common-color-text-muted)] text-center"
        />
      )}
    </div>
  );
};

const renderIconGrid = ({
  props,
  gridClassName,
  showTitle,
  showDescription,
  variant = 'four',
}: {
  props: CommonIconsProps;
  gridClassName: string;
  showTitle: boolean;
  showDescription: boolean;
  variant?: 'three' | 'four' | 'five';
}): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const icons = resolveIcons(fields);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-icons w-full py-8 px-4 ${params?.styles || ''}`}
      id={fields.HTMLID?.value || params?.RenderingIdentifier}
    >
      {showTitle && (fields.Title?.value || isEditing) && (
        <ContentSdkText
          field={fields.Title}
          tag="h2"
          className="text-[32px] leading-[47px] font-bold text-[var(--common-color-title)] text-center mb-9 block"
        />
      )}

      {icons.length > 0 ? (
        <div className={`grid gap-4 ${gridClassName}`}>
          {icons.map((item, idx) => (
            <IconCard
              key={item.id || idx}
              item={item}
              isEditing={isEditing}
              showDescription={showDescription}
              variant={variant}
            />
          ))}
        </div>
      ) : (
        isEditing && (
          <div className="p-4 text-sm text-[var(--common-color-text-muted)] border border-dashed border-[var(--common-color-border)] rounded text-center">
            No icons found. Assign items in IconList or add child icon items.
          </div>
        )
      )}
    </SiteThemeWrapper>
  );
};

export const ThreeBlocks = (props: CommonIconsProps): JSX.Element =>
  renderIconGrid({
    props,
    gridClassName: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    showTitle: true,
    showDescription: true,
    variant: 'three',
  });

export const FourBlocks = (props: CommonIconsProps): JSX.Element =>
  renderIconGrid({
    props,
    gridClassName: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    showTitle: true,
    showDescription: true,
    variant: 'four',
  });

export const FourBlocksWithoutTitle = (props: CommonIconsProps): JSX.Element =>
  renderIconGrid({
    props,
    gridClassName: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    showTitle: false,
    showDescription: true,
    variant: 'four',
  });

export const FiveBlocks = (props: CommonIconsProps): JSX.Element =>
  renderIconGrid({
    props,
    gridClassName: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
    showTitle: true,
    showDescription: false,
    variant: 'five',
  });

export const SupportFourBlocks = (props: CommonIconsProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const icons = resolveIcons(fields).slice(0, 4);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-icons w-full py-8 px-4 ${params?.styles || ''}`}
      id={fields.HTMLID?.value || params?.RenderingIdentifier}
    >
      <div className="cxa-warranty-repair-component">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {icons.map((item, idx) => {
            const cta = resolvePrimaryLink(item);
            const hasLink = Boolean(cta?.value?.href);
            const content = (
              <div className="warranty-repair__content">
                {(item.fields?.Icon?.value?.src || isEditing) && item.fields?.Icon && (
                  <div className="warranty-repair__icon warranty-repair__icon--ink">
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
                    tag="h4"
                    className="warranty-repair__main-content"
                  />
                )}
                {(item.fields?.Description?.value || isEditing) && item.fields?.Description && (
                  <ContentSdkRichText
                    field={item.fields.Description}
                    className="warranty-repair__sub-content"
                  />
                )}
              </div>
            );

            return (
              <div key={item.id || idx} className="warranty-repair">
                {hasLink && cta ? (
                  <ContentSdkLink field={cta} className="warranty-repair__link">
                    {content}
                  </ContentSdkLink>
                ) : (
                  <div className="warranty-repair__link">{content}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SiteThemeWrapper>
  );
};

export const SupportTwoBlocks = (props: CommonIconsProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const icons = resolveIcons(fields).slice(0, 2);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-icons w-full py-8 px-4 ${params?.styles || ''}`}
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

export const SupportTwoBlocksWithoutCTA = (props: CommonIconsProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const icons = resolveIcons(fields).slice(0, 2);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-icons w-full py-8 px-4 ${params?.styles || ''}`}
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

export const Default = (props: CommonIconsProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const sxaStyles = params?.styles || '';
  if (sxaStyles.includes('block-3-icons')) return <ThreeBlocks {...props} />;
  if (sxaStyles.includes('block-5-icons')) return <FiveBlocks {...props} />;

  return <FourBlocks {...props} />;
};
