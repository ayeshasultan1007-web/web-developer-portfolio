import { doc, onSnapshot, serverTimestamp, setDoc, Timestamp, type Unsubscribe } from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';
import type { WebsiteSettings } from '../types/portfolio';
import { sanitizeString, VALIDATION_LIMITS } from '../utils/validation';

const DOC_PATH = 'settings/site';

function mapSettingsDoc(data: Record<string, unknown>): WebsiteSettings {
  return {
    websiteName: String(data.websiteName || ''),
    heroTitle: String(data.heroTitle || ''),
    heroDescription: String(data.heroDescription || ''),
    footerText: String(data.footerText || ''),
    isInitialized: Boolean(data.isInitialized),
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null,
  };
}

export function subscribeSettings(
  onData: (settings: WebsiteSettings | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, 'settings', 'site'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(mapSettingsDoc(snap.data()));
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, DOC_PATH);
    },
  );
}

export async function updateSettings(settings: Omit<WebsiteSettings, 'updatedAt'>): Promise<void> {
  const payload = {
    websiteName: sanitizeString(settings.websiteName, VALIDATION_LIMITS.SETTINGS.SITE_NAME_MAX),
    heroTitle: sanitizeString(settings.heroTitle, VALIDATION_LIMITS.SETTINGS.HERO_TITLE_MAX),
    heroDescription: sanitizeString(settings.heroDescription, VALIDATION_LIMITS.SETTINGS.HERO_DESC_MAX),
    footerText: sanitizeString(settings.footerText, VALIDATION_LIMITS.SETTINGS.FOOTER_MAX),
    isInitialized: true,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'site'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, DOC_PATH);
  }
}
