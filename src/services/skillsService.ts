import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';
import type { Skill, SkillInput } from '../types/portfolio';
import { sanitizeString, VALIDATION_LIMITS } from '../utils/validation';

const COLLECTION = 'skills';

function mapSkillDoc(id: string, data: Record<string, unknown>): Skill {
  return {
    id,
    name: String(data.name || ''),
    category: String(data.category || 'Frontend Development'),
    icon: String(data.icon || 'code'),
    displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null,
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null,
  };
}

function sanitizeSkillPayload(input: SkillInput) {
  return {
    name: sanitizeString(input.name, VALIDATION_LIMITS.SKILL.NAME_MAX),
    category: sanitizeString(input.category, VALIDATION_LIMITS.SKILL.CATEGORY_MAX),
    icon: sanitizeString(input.icon || 'code', VALIDATION_LIMITS.SKILL.ICON_MAX),
    displayOrder: Math.max(
      0,
      Math.min(VALIDATION_LIMITS.SKILL.ORDER_MAX, Math.round(Number(input.displayOrder) || 0)),
    ),
  };
}

export function subscribeSkills(
  onData: (skills: Skill[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    collection(db, COLLECTION),
    (snapshot) => {
      const list = snapshot.docs.map((d) => mapSkillDoc(d.id, d.data()));
      list.sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    },
  );
}

export async function createSkill(input: SkillInput, customId?: string): Promise<string> {
  const sanitized = sanitizeSkillPayload(input);
  const docRef = customId
    ? doc(db, COLLECTION, customId.replace(/[^a-zA-Z0-9_-]/g, '-'))
    : doc(collection(db, COLLECTION));
  const path = `${COLLECTION}/${docRef.id}`;

  try {
    await setDoc(docRef, {
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSkill(skillId: string, input: SkillInput): Promise<void> {
  const path = `${COLLECTION}/${skillId}`;
  const sanitized = sanitizeSkillPayload(input);
  try {
    await updateDoc(doc(db, COLLECTION, skillId), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSkill(skillId: string): Promise<void> {
  const path = `${COLLECTION}/${skillId}`;
  try {
    await deleteDoc(doc(db, COLLECTION, skillId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function reorderSkills(orderedSkills: Skill[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    orderedSkills.forEach((skill, idx) => {
      const ref = doc(db, COLLECTION, skill.id);
      batch.update(ref, {
        name: sanitizeString(skill.name, VALIDATION_LIMITS.SKILL.NAME_MAX),
        category: sanitizeString(skill.category, VALIDATION_LIMITS.SKILL.CATEGORY_MAX),
        icon: sanitizeString(skill.icon || 'code', VALIDATION_LIMITS.SKILL.ICON_MAX),
        displayOrder: idx + 1,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, COLLECTION);
  }
}
