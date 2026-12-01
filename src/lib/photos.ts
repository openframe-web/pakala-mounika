/**
 * Real photographs used across the store, with the attribution their
 * Creative Commons licences require (shown on /photo-credits).
 * Files live in public/photos. Replace them with your own product
 * photography whenever you have it: upload photos per product in
 * Admin → Products (they take priority), or swap the files here.
 */
export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
  credit: { title: string; author: string; license: string; licenseUrl: string; source: string };
};

export const PHOTOS: Record<string, Photo> = {};

/** Default photo per product slug, used until the shop uploads its own. */
export const PRODUCT_PHOTOS: Record<string, string> = {};

export const photo = (key: string): Photo | undefined => PHOTOS[key];
