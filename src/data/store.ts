/** Shop details. Edit these to match the store. */
export const STORE = {
  name: 'GALLERY',
  fullName: 'GALLERY (House of Saree)',
  business: 'Kanchipuram silk, Banarasi and bridal sarees',
  addressLines: ['Hope College', 'Avinashi Road, Peelamedu', 'Coimbatore, Tamil Nadu'],
  phoneDisplay: '099940 84089',
  phoneTel: '+919994084089',
  hours: 'Open daily · 10:00 am – 9:00 pm',
  /** Paste the shop's exact Google Maps link / embed URL here. Empty = built from the address. */
  mapUrl: '',
  mapEmbedUrl: '',
  social: [] as { label: string; url: string }[],
  credit: 'Sample listings — prices and stock to be confirmed in store.',
};

const query = encodeURIComponent(`${STORE.fullName}, ${STORE.addressLines.join(', ')}`);

export const DIRECTIONS = STORE.mapUrl || `https://www.google.com/maps/search/?api=1&query=${query}`;
export const MAP_EMBED = STORE.mapEmbedUrl || `https://www.google.com/maps?q=${query}&output=embed`;

/** Set to false once the real products are entered. */
export const SAMPLE_DATA = true;

/** Discount applied when a full look is bought together (0.1 = 10%). */
export const BUNDLE_DISCOUNT = 0.1;

/** Blouse sizes offered on The Rack. */
export const SIZES = [34, 36, 38, 40, 42];

/** Credit line shown under The Rack once real product photos are added. */
export const IMAGE_CREDIT = 'Photographed in store';
