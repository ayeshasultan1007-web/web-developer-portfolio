import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  INITIAL_PROJECTS,
  INITIAL_SKILLS,
} from '../constants/defaultData';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';

let seedPromise: Promise<boolean> | null = null;

/**
 * Seeds initial portfolio profile, website settings, skills, and the 3 starter projects
 * into Firestore once when an authorized admin signs in and `settings/site` does not yet exist.
 */
export async function seedInitialPortfolioDataIfEmpty(): Promise<boolean> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const settingsSnap = await getDoc(doc(db, 'settings', 'site'));
      if (settingsSnap.exists()) {
        return false;
      }

      const batch = writeBatch(db);

      batch.set(doc(db, 'profile', 'main'), {
        ...DEFAULT_PROFILE,
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'settings', 'site'), {
        ...DEFAULT_SETTINGS,
        isInitialized: true,
        updatedAt: serverTimestamp(),
      });

      for (const skill of INITIAL_SKILLS) {
        const { id, ...rest } = skill;
        batch.set(doc(db, 'skills', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const project of INITIAL_PROJECTS) {
        const { id, ...rest } = project;
        batch.set(doc(db, 'projects', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      return true;
    } catch (error) {
      seedPromise = null;
      handleFirestoreError(error, OperationType.WRITE, 'settings/site');
    }
  })();

  return seedPromise;
}
