"use client";
import React, { useRef, useState } from 'react';
import {
    Image,
    ComponentRendering,
    ComponentParams,
    Page,
} from '@sitecore-content-sdk/nextjs';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import { useLocale } from 'next-intl';

// Import CSS
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import '../../assets/components/carousel.css';

interface CarouselItemFields {
    Image?: { metadata?: unknown; value?: { src?: string; alt?: string; width?: number; height?: number } };
}

interface CarouselItem {
    id: string;
    name: string;
    displayName: string;
    url: string;
    fields: CarouselItemFields;
}

interface CarouselFields {
    items?: CarouselItem[];
}

type Props = {
    fields?: CarouselFields;
    rendering?: ComponentRendering;
    params?: ComponentParams;
    page?: Page;
};

export const Default = (props: Props) => {
    const locale = useLocale();
    const { fields, params = {}, page } = props;
    const carouselItems = fields?.items ?? [];

    const [isPlaying, setIsPlaying] = useState(true);
    const swiperRef = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any

    const isEditing = page?.mode?.isEditing || false;

    const styles = `${params?.GridParameters || ''} ${params?.styles || ''}`.trim();
    const rawId = params?.RenderingIdentifier || 'carousel-main';
    const containerId = rawId.replace(/[^a-zA-Z0-9-]/g, '');

    const togglePlayPause = () => {
        if (!swiperRef.current || !swiperRef.current.autoplay) return;
        if (isPlaying) {
            swiperRef.current.autoplay.stop();
        } else {
            swiperRef.current.autoplay.start();
        }
        setIsPlaying(!isPlaying);
    };

    if (!fields) {
        return (
            <div className="carousel-section carousel-section--empty">
                <span className="is-empty-hint">New Carousel</span>
            </div>
        );
    }

    const renderCarouselItem = (item: CarouselItem, index: number) => (
        <div key={item.id || index} className="carousel-item__inner">
            <Image
                field={item.fields.Image as any} // eslint-disable-line @typescript-eslint/no-explicit-any
                className="carousel-item__image"
            />
        </div>
    );

    return (
        <section
            className={`carousel-section component ${styles} ${isEditing ? 'sc-edit-mode' : ''}`.trim()}
            id={rawId}
        >
            {carouselItems.length > 0 ? (
                isEditing ? (
                    // Edit mode: grid layout (no Swiper) so Sitecore DOM scripts can detect elements
                    <div className="carousel__edit-grid">
                        {carouselItems.map((item, index) => (
                            <div key={item.id || index} className="carousel__edit-grid-item">
                                {renderCarouselItem(item, index)}
                            </div>
                        ))}
                    </div>
                ) : (
                    // Normal (view) mode: Swiper carousel
                    <Swiper
                        key={`carousel-swiper-${locale}`}
                        onSwiper={(swiper) => {
                            swiperRef.current = swiper;
                        }}
                        modules={[Navigation, Pagination, Autoplay]}
                        loop={true}
                        speed={600}
                        autoplay={{ delay: 5000, disableOnInteraction: false }}
                        navigation={{
                            prevEl: `.carousel-swiper__prev-${containerId}`,
                            nextEl: `.carousel-swiper__next-${containerId}`,
                        }}
                        pagination={{
                            el: `.carousel-swiper__pagination-${containerId}`,
                            clickable: true,
                        }}
                        className="carousel-swiper"
                    >
                        {carouselItems.map((item, index) => (
                            <SwiperSlide key={item.id || index} className="carousel-item">
                                {renderCarouselItem(item, index)}
                            </SwiperSlide>
                        ))}

                        <button className={`carousel-swiper__prev carousel-swiper__prev-${containerId}`}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="18" height="18">
                                <polyline points="15 18 9 12 15 6" />
                            </svg>
                        </button>
                        <button className={`carousel-swiper__next carousel-swiper__next-${containerId}`}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="18" height="18">
                                <polyline points="9 18 15 12 9 6" />
                            </svg>
                        </button>

                        <div className="carousel-controls">
                            <div className="carousel-controls__inner">
                                <div className={`carousel-swiper__pagination carousel-swiper__pagination-${containerId}`} />
                                <button className="carousel-swiper__play-pause" onClick={togglePlayPause}>
                                    {isPlaying ? (
                                        <svg className="icon-pause" viewBox="0 0 24 24" fill="currentColor" width="13" height="13">
                                            <rect x="5" y="3" width="4" height="18" rx="1" />
                                            <rect x="15" y="3" width="4" height="18" rx="1" />
                                        </svg>
                                    ) : (
                                        <svg className="icon-play" viewBox="0 0 24 24" fill="currentColor" width="13" height="13">
                                            <path d="M8 5v14l11-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>
                    </Swiper>
                )
            ) : (
                <div className="carousel__edit-wrap">
                    <p style={{ textAlign: 'center', lineHeight: '150px', color: '#666' }}>
                        No Carousel item, Please click edit carousel in Sitecore.
                    </p>
                </div>
            )}
        </section>
    );
};
