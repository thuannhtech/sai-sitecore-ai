'use client';

import React, { JSX, useState } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  NextImage as ContentSdkImage,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { SiteThemeWrapper } from '../../../theme/SiteThemeWrapper';
import { getImageDimensions } from '../../../theme/image-utils';
import './CommonBrowserCategory.css';

export interface SitecoreCategoryNode {
  id?: string;
  name?: string;
  fields?: {
    Title?: Field<string>;
    Image?: ImageField;
    URL?: LinkField;
    SubCategories?: SitecoreCategoryNode[];
    Devices?: SitecoreCategoryNode[];
  };
  // Legacy JSON shape support
  pass_id_to_sub?: string;
  category_name?: string;
  item_text?: string;
  url_image?: string;
  imageUrl?: string;
  alt?: string;
  url?: string;
  sub_product_categories?: SitecoreCategoryNode[];
  devices?: SitecoreCategoryNode[];
}

export interface CommonBrowserCategoryFields {
  'Title Header'?: Field<string>;
  'Sub Title Header'?: Field<string>;
  'Title Step 1'?: Field<string>;
  'Title Step 2'?: Field<string>;
  'Button Back'?: Field<string>;
  'Button Close'?: Field<string>;
  'Not Found Data Text'?: Field<string>;
  BaseTargetUrl?: Field<string>;
  SearchEndpoint?: Field<string>;
  HTMLID?: Field<string>;
  Categories?: SitecoreCategoryNode[] | Field<string>;
  children?: SitecoreCategoryNode[];
  [key: string]: unknown;
}

export type CommonBrowserCategoryProps = ComponentProps & {
  fields?: CommonBrowserCategoryFields;
};

const resolveCategories = (fields: CommonBrowserCategoryFields): SitecoreCategoryNode[] => {
  const fromTreelist = Array.isArray(fields.Categories)
    ? fields.Categories
    : fields.Categories &&
        typeof fields.Categories === 'object' &&
        'value' in fields.Categories &&
        typeof fields.Categories.value === 'string'
      ? (() => {
          try {
            const parsed = JSON.parse(fields.Categories.value);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        })()
      : [];
  const fromChildren = Array.isArray(fields.children) ? fields.children : [];
  return fromTreelist.length > 0 ? fromTreelist : fromChildren;
};

const getNodeTitle = (node: SitecoreCategoryNode): string =>
  node.fields?.Title?.value || node.category_name || node.item_text || node.name || '';

const getNodeChildren = (node: SitecoreCategoryNode): SitecoreCategoryNode[] =>
  node.fields?.SubCategories ||
  node.fields?.Devices ||
  node.sub_product_categories ||
  node.devices ||
  [];

const renderNodeImage = (node: SitecoreCategoryNode): JSX.Element | null => {
  const imageField = node.fields?.Image;
  if (imageField?.value?.src) {
    const dims = getImageDimensions(imageField);
    return (
      <div className="supplies-list__item--image">
        <ContentSdkImage
          field={imageField}
          width={dims.width || 162}
          height={dims.height || 121}
        />
      </div>
    );
  }
  const fallbackSrc = node.url_image || node.imageUrl;
  if (fallbackSrc) {
    return (
      <div className="supplies-list__item--image">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={fallbackSrc} alt={node.alt || getNodeTitle(node)} />
      </div>
    );
  }
  return null;
};

const BrowserCategoryBase = (
  props: CommonBrowserCategoryProps,
  variantClass: string
): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [activeSubCategoryId, setActiveSubCategoryId] = useState<string | null>(null);

  if (!fields) {
    if (!isEditing) return <></>;
    return (
      <SiteThemeWrapper
        siteName={page?.siteName}
        className={`common-browser-category ${variantClass} ${params?.styles || ''}`}
      >
        <div className="p-6 border border-dashed border-[var(--common-color-border)] rounded-[var(--common-radius-card-sm)] text-[var(--common-color-text-muted)] text-sm">
          CommonBrowserCategory: Please assign a datasource item.
        </div>
      </SiteThemeWrapper>
    );
  }

  const categories = resolveCategories(fields);
  const activeCategory = categories.find(
    (cat, idx) => (cat.pass_id_to_sub || cat.id || `cat-${idx}`) === activeCategoryId
  );
  const subCategories = activeCategory ? getNodeChildren(activeCategory) : [];
  const activeSubCategory = subCategories.find(
    (sub, idx) => (sub.id || `sub-${idx}`) === activeSubCategoryId
  );
  const devices = activeSubCategory ? getNodeChildren(activeSubCategory) : [];
  const baseTargetUrl = fields.BaseTargetUrl?.value || '/en/support';
  const htmlId = fields.HTMLID?.value || undefined;

  const handleSelectCategory = (catId: string) => {
    if (activeCategoryId === catId) {
      setActiveCategoryId(null);
      setActiveSubCategoryId(null);
      return;
    }
    setActiveCategoryId(catId);
    setActiveSubCategoryId(null);
  };

  const handleClose = () => {
    setActiveCategoryId(null);
    setActiveSubCategoryId(null);
  };

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      id={htmlId}
      className={`common-browser-category cxa-product-supplies-category ${variantClass} ${params?.styles || ''}`}
    >
      <div className="supplies-header">
        <h2 className="supplies-header__title">
          <ContentSdkText field={fields['Title Header']} />
        </h2>
        <div className="supplies-header__sub-title">
          <ContentSdkText field={fields['Sub Title Header']} />
        </div>
      </div>

      {categories.length > 0 ? (
        <div className="supplies-list">
          {categories.map((category, idx) => {
            const catId = category.pass_id_to_sub || category.id || `cat-${idx}`;
            const isActive = activeCategoryId === catId;
            return (
              <div className="supplies-list__item" key={catId}>
                <button
                  type="button"
                  className={`supplies-list__item--link tab-links ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelectCategory(catId)}
                >
                  {renderNodeImage(category)}
                  <div className="supplies-list__item--label">{getNodeTitle(category)}</div>
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        isEditing && (
          <div className="text-center text-sm text-[var(--common-color-text-muted)] py-4">
            CommonBrowserCategory: No category items configured in Categories field.
          </div>
        )
      )}

      {activeCategory && (
        <div className="supplies-select tab-content active">
          {!activeSubCategoryId ? (
            <div className="supplies-select__content-1">
              <div className="supplies-select__header">
                <span className="supplies-select__header--btn-back" aria-hidden="true">
                  &nbsp;
                </span>
                <div className="supplies-select__header--text-step">
                  <ContentSdkText field={fields['Title Step 1']} />
                </div>
                <button
                  type="button"
                  className="supplies-select__header--btn-close"
                  onClick={handleClose}
                >
                  <ContentSdkText field={fields['Button Close']} />
                </button>
              </div>
              {subCategories.length > 0 ? (
                <div className="supplies-select__content-step supplies-select__content-step-1">
                  {subCategories.map((sub, idx) => {
                    const subId = sub.id || `sub-${idx}`;
                    return (
                      <div className="supplies-select__content-step--item" key={subId}>
                        <button
                          type="button"
                          className="supplies-list__item--link supplies-select__content-step--link tab-links"
                          onClick={() => setActiveSubCategoryId(subId)}
                        >
                          {renderNodeImage(sub)}
                          <div className="supplies-list__item--label">{getNodeTitle(sub)}</div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="supplies-select__not-found">
                  <ContentSdkText field={fields['Not Found Data Text']} />
                </div>
              )}
            </div>
          ) : (
            <div className="supplies-select__content-2">
              <div className="supplies-select__header">
                <button
                  type="button"
                  className="supplies-select__header--btn-back"
                  onClick={() => setActiveSubCategoryId(null)}
                >
                  &#8249; <ContentSdkText field={fields['Button Back']} />
                </button>
                <div className="supplies-select__header--text-step">
                  <ContentSdkText field={fields['Title Step 2']} />
                </div>
                <button
                  type="button"
                  className="supplies-select__header--btn-close"
                  onClick={handleClose}
                >
                  <ContentSdkText field={fields['Button Close']} />
                </button>
              </div>
              {devices.length > 0 ? (
                <div className="supplies-select__content-step supplies-select__content-step-2">
                  {devices.map((device, idx) => {
                    const title = getNodeTitle(device);
                    const href =
                      device.fields?.URL?.value?.href ||
                      device.url ||
                      `${baseTargetUrl}/${encodeURIComponent(title)}`;
                    return (
                      <div className="supplies-select__content-step--item" key={device.id || idx}>
                        <a
                          href={href}
                          className="supplies-list__item--link supplies-select__content-step--link"
                        >
                          {renderNodeImage(device)}
                          <div className="supplies-list__item--label">{title}</div>
                        </a>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="supplies-select__not-found">
                  <ContentSdkText field={fields['Not Found Data Text']} />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </SiteThemeWrapper>
  );
};

export const Default = (props: CommonBrowserCategoryProps): JSX.Element =>
  BrowserCategoryBase(props, 'browser-category-default');

export const FaqByCategory = (props: CommonBrowserCategoryProps): JSX.Element =>
  BrowserCategoryBase(props, 'browser-category-faq');

export const GtSuppliesByCategory = (props: CommonBrowserCategoryProps): JSX.Element =>
  BrowserCategoryBase(props, 'browser-category-gt-supplies');

export const SuppliesByCategory = (props: CommonBrowserCategoryProps): JSX.Element =>
  BrowserCategoryBase(props, 'browser-category-supplies');
