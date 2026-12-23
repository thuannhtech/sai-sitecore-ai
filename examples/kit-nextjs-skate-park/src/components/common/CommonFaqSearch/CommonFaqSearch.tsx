'use client';

import React, { FormEvent, JSX, useId, useState } from 'react';
import {
  Field,
  RichText as ContentSdkRichText,
  RichTextField,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { SiteThemeWrapper } from '../../../theme/SiteThemeWrapper';
import './CommonFaqSearch.css';

export interface CommonFaqSearchFields {
  MainContent?: Field<string>;
  SubContent?: Field<string>;
  PlaceholderInputSearch?: Field<string>;
  'Error Title'?: Field<string>;
  'Error Empty'?: RichTextField | Field<string>;
  'Error Duplicate'?: RichTextField | Field<string>;
  'Error Not Mapping'?: RichTextField | Field<string>;
  [key: string]: unknown;
}

export type CommonFaqSearchProps = ComponentProps & {
  fields?: CommonFaqSearchFields;
};

type ErrorState = 'empty' | 'not-mapping' | 'duplicate' | null;

export const Default = (props: CommonFaqSearchProps): JSX.Element => (
  <FaqSearchInner {...props} variant="default" />
);

export const SupplySearch = (props: CommonFaqSearchProps): JSX.Element => (
  <FaqSearchInner {...props} variant="supply" />
);

const FaqSearchInner = (
  props: CommonFaqSearchProps & { variant: 'default' | 'supply' }
): JSX.Element => {
  const { fields, params, page, variant } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [errorState, setErrorState] = useState<ErrorState>(null);

  if (!fields) {
    if (!isEditing) return <></>;
    return (
      <SiteThemeWrapper
        siteName={page?.siteName}
        className={`common-faq-search ${variant === 'supply' ? 'common-faq-search--supply' : ''} cxa-faq-search-component ${params?.styles || ''}`}
      >
        <div className="p-6 border border-dashed border-[var(--common-color-border)] rounded-[var(--common-radius-card-sm)] text-[var(--common-color-text-muted)] text-sm">
          CommonFaqSearch: Please assign a datasource item.
        </div>
      </SiteThemeWrapper>
    );
  }

  const placeholder = fields.PlaceholderInputSearch?.value || 'e.g. MFC-L3760CDW';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setErrorState('empty');
      return;
    }
    // Navigate to global search / support model lookup when submitted
    const targetUrl = `/en/global-search?q=${encodeURIComponent(trimmed)}`;
    if (typeof window !== 'undefined') {
      window.location.href = targetUrl;
    }
  };

  return (
    <SiteThemeWrapper
      siteName={page?.siteName}
      className={`common-faq-search ${variant === 'supply' ? 'common-faq-search--supply' : ''} cxa-faq-search-component ${params?.styles || ''}`}
    >
      <div className="search-model">
        <div className="search-model_header">
          <div className="search-model_main-content">
            <ContentSdkText field={fields.MainContent} />
          </div>
          <div className="search-model_sub-content">
            <ContentSdkText field={fields.SubContent} />
          </div>
        </div>
        <div className={variant === 'supply' ? 'w-full' : 'col-12 col-md-6 m-auto'}>
          <form className="search-model_input" onSubmit={handleSubmit}>
            <input
              type="text"
              id={inputId}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              aria-label={fields.MainContent?.value || 'Search device model'}
            />
            {query && (
              <button
                type="button"
                className="ui-autocomplete-clear"
                aria-label="Clear search"
                onClick={() => setQuery('')}
              >
                &times;
              </button>
            )}
          </form>
        </div>
      </div>

      {errorState && (
        <div className="common-faq-search-modal-backdrop" role="dialog" aria-modal="true">
          <div className="common-faq-search-modal">
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => setErrorState(null)}
            >
              &times;
            </button>
            <div className="modal-body">
              {errorState === 'empty' && (
                <div className="error-message error-empty">
                  <ContentSdkRichText field={fields['Error Empty'] as RichTextField} />
                </div>
              )}
              {errorState === 'duplicate' && (
                <div className="error-message error-duplicate">
                  <div className="message-header">
                    <span>
                      <ContentSdkText field={fields['Error Title']} />
                    </span>
                  </div>
                  <ContentSdkRichText field={fields['Error Duplicate'] as RichTextField} />
                </div>
              )}
              {errorState === 'not-mapping' && (
                <div className="error-message error-not-mapping">
                  <ContentSdkRichText field={fields['Error Not Mapping'] as RichTextField} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </SiteThemeWrapper>
  );
};
