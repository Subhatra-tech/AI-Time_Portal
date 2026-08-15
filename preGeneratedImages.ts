export interface PreGeneratedImageConfig {
  yearKey: string;
  filename: string;
  path: string;
  title: string;
  defaultFallbackUrl: string;
}

export const PRE_GENERATED_IMAGES_MAP: Record<string, PreGeneratedImageConfig> = {
  '2560-bc': {
    yearKey: '2560 BC',
    filename: '2560-bc.jpg',
    path: '/images/history/2560-bc.jpg',
    title: 'Great Pyramid of Giza completed',
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_10.22.38_AM_hwlxdl',
  },
  '1332-bc': {
    yearKey: '1332 BC',
    filename: '1332-bc.jpg',
    path: '/images/history/1332-bc.jpg',
    title: "Tutankhamun's reign",
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_10.45.13_AM_rsd3op',
  },
  '300-bc': {
    yearKey: '300 BC',
    filename: '300-bc.jpg',
    path: '/images/history/300-bc.jpg',
    title: 'Hellenistic era / Library of Alexandria',
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_10.49.32_AM_tejxaf',
  },
  '79-ad': {
    yearKey: '79 AD',
    filename: '79-ad.jpg',
    path: '/images/history/79-ad.jpg',
    title: 'Eruption of Mount Vesuvius',
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_10.55.43_AM_seda5e',
  },
  '1492': {
    yearKey: '1492',
    filename: '1492.jpg',
    path: '/images/history/1492.jpg',
    title: 'Voyage of Columbus',
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_10.59.31_AM_u1ikne',
  },
  '1776': {
    yearKey: '1776',
    filename: '1776.jpg',
    path: '/images/history/1776.jpg',
    title: 'American Declaration of Independence',
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.03.35_AM_uzf36r',
  },
  '1869': {
    yearKey: '1869',
    filename: '1869.jpg',
    path: '/images/history/1869.jpg',
    title: 'Opening of the Suez Canal, Egypt',
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.08.35_AM_zduq67',
  },
  '1922': {
    yearKey: '1922',
    filename: '1922.jpg',
    path: '/images/history/1922.jpg',
    title: "Discovery of Tutankhamun's tomb",
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.24.02_AM_oipyoq',
  },
  '1947': {
    yearKey: '1947',
    filename: '1947.jpg',
    path: '/images/history/1947.jpg',
    title: 'Indian Independence & Partition',
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.12.29_AM_i71xsq',
  },
  '1969': {
    yearKey: '1969',
    filename: '1969.jpg',
    path: '/images/history/1969.jpg',
    title: 'Moon Landing',
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.15.01_AM_oxszns',
  },
  '2025': {
    yearKey: '2025',
    filename: '2025.jpg',
    path: '/images/history/2025.jpg',
    title: 'Present day',
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.24.01_AM_dszxqp',
  },
  '2100': {
    yearKey: '2100',
    filename: '2100.jpg',
    path: '/images/history/2100.jpg',
    title: 'Near-future speculative',
    defaultFallbackUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.28.17_AM_u0rlvr',
  },
};

/**
 * Normalizes user input year string to find matching pre-generated image key.
 * E.g., "2560 BC", "2560bc", "2560-bc", "2560" -> "2560-bc"
 * "1947", "1947 AD", "1947ad" -> "1947"
 * "79 AD", "79", "79ad" -> "79-ad"
 */
export function normalizeYearToKey(yearStr: string): string {
  if (!yearStr) return '';
  const clean = yearStr.trim().toLowerCase();
  
  const isBC = /bc|bce|b\.c\.|b\.c\.e\./.test(clean);
  const isAD = /ad|ce|a\.d\.|c\.e\./.test(clean);
  
  const numMatch = clean.match(/\d+/);
  if (!numMatch) return '';
  const num = numMatch[0];

  if (isBC) {
    return `${num}-bc`;
  }

  if (num === '79' && (isAD || !isBC)) {
    return '79-ad';
  }

  if (num === '2560' || num === '1332' || num === '300') {
    return `${num}-bc`;
  }

  return num;
}

/**
 * Returns pre-generated local image path if year exists in map, or null.
 */
export function getPreGeneratedImage(yearStr: string): string | null {
  const key = normalizeYearToKey(yearStr);
  if (key && PRE_GENERATED_IMAGES_MAP[key]) {
    return PRE_GENERATED_IMAGES_MAP[key].path;
  }
  return null;
}

/**
 * Returns full config object including fallback URL if missing on disk.
 */
export function getPreGeneratedImageConfig(yearStr: string): PreGeneratedImageConfig | null {
  const key = normalizeYearToKey(yearStr);
  if (key && PRE_GENERATED_IMAGES_MAP[key]) {
    return PRE_GENERATED_IMAGES_MAP[key];
  }
  return null;
}
