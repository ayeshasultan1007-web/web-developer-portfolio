import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';
import type { ContactMessage, ContactMessageInput } from '../types/portfolio';
import { isValidEmail, sanitizeString, VALIDATION_LIMITS } from '../utils/validation';

const COLLECTION = 'messages';

function mapMessageDoc(id: string, data: Record<string, unknown>): ContactMessage {
  return {
    id,
    name: String(data.name || ''),
    email: String(data.email || ''),
    subject: String(data.subject || ''),
    message: String(data.message || ''),
    isRead: Boolean(data.isRead),
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null,
  };
}

export async function submitContactMessage(input: ContactMessageInput): Promise<string> {
  const name = sanitizeString(input.name, VALIDATION_LIMITS.MESSAGE.NAME_MAX);
  const email = sanitizeString(input.email, VALIDATION_LIMITS.MESSAGE.EMAIL_MAX);
  const subject = sanitizeString(input.subject, VALIDATION_LIMITS.MESSAGE.SUBJECT_MAX);
  const message = sanitizeString(input.message, VALIDATION_LIMITS.MESSAGE.BODY_MAX);

  if (name.length < VALIDATION_LIMITS.MESSAGE.NAME_MIN) {
    throw new Error('Please enter your name (at least 2 characters).');
  }
  if (!isValidEmail(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (subject.length < VALIDATION_LIMITS.MESSAGE.SUBJECT_MIN) {
    throw new Error('Please enter a subject (at least 2 characters).');
  }
  if (message.length < VALIDATION_LIMITS.MESSAGE.BODY_MIN) {
    throw new Error('Please enter a message (at least 10 characters).');
  }

  const docRef = doc(collection(db, COLLECTION));
  const path = `${COLLECTION}/${docRef.id}`;

  try {
    await setDoc(docRef, {
      name,
      email,
      subject,
      message,
      isRead: false,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeMessages(
  onData: (messages: ContactMessage[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    collection(db, COLLECTION),
    (snapshot) => {
      const list = snapshot.docs.map((d) => mapMessageDoc(d.id, d.data()));
      list.sort((a, b) => {
        const tA = a.createdAt ? a.createdAt.getTime() : 0;
        const tB = b.createdAt ? b.createdAt.getTime() : 0;
        return tB - tA;
      });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    },
  );
}

export async function setMessageReadStatus(message: ContactMessage, isRead: boolean): Promise<void> {
  const path = `${COLLECTION}/${message.id}`;
  try {
    await updateDoc(doc(db, COLLECTION, message.id), {
      isRead: Boolean(isRead),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessage(messageId: string): Promise<void> {
  const path = `${COLLECTION}/${messageId}`;
  try {
    await deleteDoc(doc(db, COLLECTION, messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
