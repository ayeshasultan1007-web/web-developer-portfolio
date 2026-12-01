import { doc, onSnapshot, serverTimestamp, setDoc, Timestamp, type Unsubscribe } from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';
import type { Profile } from '../types/portfolio';
import { isSafeHttpUrl, isValidEmail, sanitizeString, VALIDATION_LIMITS } from '../utils/validation';

const DOC_PATH = 'profile/main';

function mapProfileDoc(data: Record<string, unknown>): Profile {
  return {
    name: String(data.name || ''),
    professionalTitle: String(data.professionalTitle || ''),
    heroIntroduction: String(data.heroIntroduction || ''),
    aboutDescription: String(data.aboutDescription || ''),
    profileImage: String(data.profileImage || ''),
    profileImagePath: String(data.profileImagePath || ''),
    contactEmail: String(data.contactEmail || ''),
    githubUrl: String(data.githubUrl || ''),
    linkedinUrl: String(data.linkedinUrl || ''),
    resumeUrl: String(data.resumeUrl || ''),
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null,
  };
}

export function subscribeProfile(
  onData: (profile: Profile | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, 'profile', 'main'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(mapProfileDoc(snap.data()));
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, DOC_PATH);
    },
  );
}

export async function updateProfile(profile: Omit<Profile, 'updatedAt'>): Promise<void> {
  const contactEmail = sanitizeString(profile.contactEmail, VALIDATION_LIMITS.MESSAGE.EMAIL_MAX);
  if (contactEmail && !isValidEmail(contactEmail)) {
    throw new Error('Please enter a valid contact email address.');
  }

  const payload = {
    name: sanitizeString(profile.name, VALIDATION_LIMITS.PROFILE.NAME_MAX),
    professionalTitle: sanitizeString(profile.professionalTitle, VALIDATION_LIMITS.PROFILE.TITLE_MAX),
    heroIntroduction: sanitizeString(profile.heroIntroduction, VALIDATION_LIMITS.PROFILE.HERO_INTRO_MAX),
    aboutDescription: sanitizeString(profile.aboutDescription, VALIDATION_LIMITS.PROFILE.ABOUT_MAX),
    profileImage: isSafeHttpUrl(profile.profileImage)
      ? sanitizeString(profile.profileImage, VALIDATION_LIMITS.PROJECT.IMAGE_URL_MAX)
      : '',
    profileImagePath: sanitizeString(profile.profileImagePath || '', VALIDATION_LIMITS.PROJECT.PATH_MAX),
    contactEmail,
    githubUrl: isSafeHttpUrl(profile.githubUrl)
      ? sanitizeString(profile.githubUrl, VALIDATION_LIMITS.PROJECT.URL_MAX)
      : '',
    linkedinUrl: isSafeHttpUrl(profile.linkedinUrl)
      ? sanitizeString(profile.linkedinUrl, VALIDATION_LIMITS.PROJECT.URL_MAX)
      : '',
    resumeUrl: isSafeHttpUrl(profile.resumeUrl)
      ? sanitizeString(profile.resumeUrl, VALIDATION_LIMITS.PROJECT.URL_MAX)
      : '',
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'profile', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, DOC_PATH);
  }
}
