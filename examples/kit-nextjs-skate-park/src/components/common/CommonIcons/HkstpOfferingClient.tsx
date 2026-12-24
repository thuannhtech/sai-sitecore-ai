'use client';

import React, { useState } from 'react';
import { Field, ImageField, RichText as ContentSdkRichText, RichTextField } from '@sitecore-content-sdk/nextjs';

export interface OfferingCardData {
  id: string;
  title: string;
  imgSrc?: string;
  altText: string;
  description?: RichTextField;
}

export const HkstpOfferingCardsView = ({
  titleText,
  cards,
}: {
  titleText: string;
  cards: OfferingCardData[];
}) => {
  const [mobileIdx, setMobileIdx] = useState(0);
  const current = cards[mobileIdx] || cards[0];

  const renderCard = (card: OfferingCardData) => (
    <article className="hkstp-offering-card" key={card.id}>
      <div className="hkstp-offering-header">
        <h5 className="hkstp-offering-title">{card.title}</h5>
      </div>
      <div className="hkstp-offering-icon-wrap">
        {card.imgSrc && <img src={card.imgSrc} alt={card.altText} loading="lazy" />}
      </div>
      <div className="hkstp-offering-body">
        {card.description && <ContentSdkRichText field={card.description} />}
      </div>
    </article>
  );

  return (
    <div className="hkstp-offering-inner">
      <h2 className="hkstp-offering-heading">{titleText}</h2>
      <div className="hkstp-offering-grid">{cards.map(renderCard)}</div>

      {current && (
        <div className="hkstp-offering-mobile">
          {renderCard(current)}
          <div className="hkstp-offering-carousel-controls">
            <button
              type="button"
              className="hkstp-offering-carousel-btn"
              aria-label="Previous offering"
              onClick={() => setMobileIdx((p) => (p === 0 ? cards.length - 1 : p - 1))}
            >
              ‹
            </button>
            <button
              type="button"
              className="hkstp-offering-carousel-btn hkstp-offering-carousel-btn--dark"
              aria-label="Next offering"
              onClick={() => setMobileIdx((p) => (p === cards.length - 1 ? 0 : p + 1))}
            >
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export type OfferingItemLike = {
  id?: string;
  fields?: {
    Title?: Field<string>;
    Icon?: ImageField;
    Image?: ImageField;
    Description?: RichTextField;
  };
};
