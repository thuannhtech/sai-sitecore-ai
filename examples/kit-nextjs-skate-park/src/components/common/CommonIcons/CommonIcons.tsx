import React, { JSX } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  NextImage as ContentSdkImage,
  Link as ContentSdkLink,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { SiteThemeWrapper } from '../../../theme/SiteThemeWrapper';
import { getImageDimensions } from '../../../theme/image-utils';

export interface CommonIconItem {
  id?: string;
  fields?: {
    Icon?: ImageField;
    Title?: Field<string>;
    Description?: Field<string>;
    URL?: LinkField;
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

const IconCard = ({
  item,
  isEditing,
  showDescription = true,
  compact = false,
}: {
  item: CommonIconItem;
  isEditing: boolean;
  showDescription?: boolean;
  compact?: boolean;
}): JSX.Element => {
  const iconField = item.fields?.Icon;
  const titleField = item.fields?.Title;
  const descField = item.fields?.Description;
  const urlField = item.fields?.URL;
  const hasLink = Boolean(urlField?.value?.href);

  const innerContent = (
    <>
      {(iconField?.value?.src || isEditing) && iconField && (
        <div className="mb-3 flex justify-center">
          <ContentSdkImage
            field={iconField}
            className={compact ? 'h-12 w-12 object-contain' : 'h-16 w-16 object-contain'}
            {...getImageDimensions(iconField, 96, 96)}
          />
        </div>
      )}
      {(titleField?.value || isEditing) && (
        <ContentSdkText
          field={titleField}
          tag="h3"
          className="text-base md:text-lg font-bold text-[var(--common-color-title)] text-center block"
        />
      )}
    </>
  );

  return (
    <div
      id={item.fields?.HTMLID?.value || undefined}
      className="flex flex-col items-center text-center p-4 rounded-[var(--common-radius-card-sm)] transition-colors hover:bg-[var(--common-color-surface)]"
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
      {showDescription && (descField?.value || isEditing) && (
        <ContentSdkText
          field={descField}
          tag="p"
          className="mt-2 text-sm leading-5 text-[var(--common-color-text-muted)] text-center"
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
  compact = false,
}: {
  props: CommonIconsProps;
  gridClassName: string;
  showTitle: boolean;
  showDescription: boolean;
  compact?: boolean;
}): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const icons = resolveIcons(fields);

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-icons py-8 px-4 max-w-7xl mx-auto ${params?.styles || ''}`}
      id={fields.HTMLID?.value || params?.RenderingIdentifier}
    >
      {showTitle && (fields.Title?.value || isEditing) && (
        <ContentSdkText
          field={fields.Title}
          tag="h2"
          className="text-2xl md:text-3xl font-bold text-[var(--common-color-title)] text-center mb-8 block"
        />
      )}

      {icons.length > 0 ? (
        <div className={`grid gap-6 ${gridClassName}`}>
          {icons.map((item, idx) => (
            <IconCard
              key={item.id || idx}
              item={item}
              isEditing={isEditing}
              showDescription={showDescription}
              compact={compact}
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
  });

export const FourBlocks = (props: CommonIconsProps): JSX.Element =>
  renderIconGrid({
    props,
    gridClassName: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    showTitle: true,
    showDescription: true,
  });

export const FourBlocksWithoutTitle = (props: CommonIconsProps): JSX.Element =>
  renderIconGrid({
    props,
    gridClassName: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    showTitle: false,
    showDescription: true,
  });

export const FiveBlocks = (props: CommonIconsProps): JSX.Element =>
  renderIconGrid({
    props,
    gridClassName: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
    showTitle: true,
    showDescription: false,
    compact: true,
  });

export const Default = (props: CommonIconsProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  if (!fields) return <EmptyDatasourceFallback page={page} params={params} isEditing={isEditing} />;

  const sxaStyles = params?.styles || '';
  if (sxaStyles.includes('block-3-icons')) return <ThreeBlocks {...props} />;
  if (sxaStyles.includes('block-5-icons')) return <FiveBlocks {...props} />;

  return <FourBlocks {...props} />;
};
