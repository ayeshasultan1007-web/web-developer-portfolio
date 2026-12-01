/**
 * Validation constants and helpers synchronized 1:1 with firebase-blueprint.json
 * and firestore.rules volumetric bounds.
 */

export const VALIDATION_LIMITS = {
  PROJECT: {
    TITLE_MIN: 2,
    TITLE_MAX: 120,
    SLUG_MIN: 2,
    SLUG_MAX: 140,
    SLUG_PATTERN: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    SHORT_DESC_MIN: 10,
    SHORT_DESC_MAX: 320,
    FULL_DESC_MIN: 10,
    FULL_DESC_MAX: 6000,
    CATEGORY_MIN: 2,
    CATEGORY_MAX: 60,
    URL_MAX: 1024,
    IMAGE_URL_MAX: 2048,
    PATH_MAX: 512,
    GALLERY_MAX: 8,
    TECH_MAX_COUNT: 15,
    TECH_ITEM_MAX: 40,
    DATE_MAX: 40,
  },
  SKILL: {
    NAME_MIN: 1,
    NAME_MAX: 60,
    CATEGORY_MIN: 2,
    CATEGORY_MAX: 60,
    ICON_MAX: 40,
    ORDER_MAX: 10000,
  },
  MESSAGE: {
    NAME_MIN: 2,
    NAME_MAX: 100,
    EMAIL_MIN: 5,
    EMAIL_MAX: 160,
    EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    SUBJECT_MIN: 2,
    SUBJECT_MAX: 180,
    BODY_MIN: 10,
    BODY_MAX: 4000,
  },
  PROFILE: {
    NAME_MIN: 2,
    NAME_MAX: 100,
    TITLE_MIN: 2,
    TITLE_MAX: 100,
    HERO_INTRO_MIN: 10,
    HERO_INTRO_MAX: 800,
    ABOUT_MIN: 10,
    ABOUT_MAX: 3000,
  },
  SETTINGS: {
    SITE_NAME_MIN: 2,
    SITE_NAME_MAX: 100,
    HERO_TITLE_MIN: 2,
    HERO_TITLE_MAX: 140,
    HERO_DESC_MIN: 10,
    HERO_DESC_MAX: 800,
    FOOTER_MIN: 2,
    FOOTER_MAX: 240,
  },
  UPLOAD: {
    MAX_BYTES: 10 * 1024 * 1024, // 10MB
    ALLOWED_TYPES: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'],
    ALLOWED_EXTENSIONS: ['png', 'jpg', 'jpeg', 'webp'],
  },
} as const;

export function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (/^firestore-media:\/\/[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return (
    trimmed.length >= VALIDATION_LIMITS.MESSAGE.EMAIL_MIN &&
    trimmed.length <= VALIDATION_LIMITS.MESSAGE.EMAIL_MAX &&
    VALIDATION_LIMITS.MESSAGE.EMAIL_PATTERN.test(trimmed)
  );
}

export function validateImageFile(file: File): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const mimeOk = VALIDATION_LIMITS.UPLOAD.ALLOWED_TYPES.includes(file.type as never);
  const extOk = VALIDATION_LIMITS.UPLOAD.ALLOWED_EXTENSIONS.includes(ext as never);
  if (!mimeOk && !extOk) {
    return 'Unsupported file type. Please choose a JPG, JPEG, PNG, or WebP image.';
  }
  if (file.size <= 0 || file.size > VALIDATION_LIMITS.UPLOAD.MAX_BYTES) {
    return 'Image file size must be under 10 MB.';
  }
  return null;
}
