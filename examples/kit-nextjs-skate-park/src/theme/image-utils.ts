import { ImageField } from '@sitecore-content-sdk/nextjs';

export function getImageDimensions(
  image?: ImageField,
  fallbackWidth = 1200,
  fallbackHeight = 675
): { width: number; height: number } {
  const w = Number(image?.value?.width);
  const h = Number(image?.value?.height);
  return {
    width: Number.isFinite(w) && w > 0 ? w : fallbackWidth,
    height: Number.isFinite(h) && h > 0 ? h : fallbackHeight,
  };
}
