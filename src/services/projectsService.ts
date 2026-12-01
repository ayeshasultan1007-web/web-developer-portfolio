import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';
import type { Project, ProjectInput } from '../types/portfolio';
import { generateSlug } from '../utils/slugify';
import { isSafeHttpUrl, sanitizeString, VALIDATION_LIMITS } from '../utils/validation';
import { deleteStorageFile } from './storageService';

const COLLECTION = 'projects';

function mapProjectDoc(id: string, data: Record<string, unknown>): Project {
  const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;
  const updatedAt = data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null;
  const galleryRaw = Array.isArray(data.galleryImages) ? data.galleryImages : [];
  const techRaw = Array.isArray(data.technologies) ? data.technologies : [];

  return {
    id,
    title: String(data.title || ''),
    slug: String(data.slug || id),
    shortDescription: String(data.shortDescription || ''),
    fullDescription: String(data.fullDescription || ''),
    category: String(data.category || 'Web Application'),
    thumbnailUrl: String(data.thumbnailUrl || ''),
    thumbnailPath: String(data.thumbnailPath || ''),
    galleryImages: galleryRaw
      .filter((item): item is { url: string; path: string } => Boolean(item && typeof item === 'object'))
      .map((item) => ({ url: String(item.url || ''), path: String(item.path || '') })),
    technologies: techRaw.map((t) => String(t)).filter(Boolean),
    liveUrl: String(data.liveUrl || ''),
    githubUrl: String(data.githubUrl || ''),
    featured: Boolean(data.featured),
    status: (data.status as Project['status']) || 'Completed',
    projectDate: String(data.projectDate || ''),
    createdAt,
    updatedAt,
  };
}

function sanitizeProjectPayload(input: ProjectInput) {
  const title = sanitizeString(input.title, VALIDATION_LIMITS.PROJECT.TITLE_MAX);
  const slugCandidate = generateSlug(input.slug || title);
  const slug = slugCandidate.slice(0, VALIDATION_LIMITS.PROJECT.SLUG_MAX);
  const shortDescription = sanitizeString(input.shortDescription, VALIDATION_LIMITS.PROJECT.SHORT_DESC_MAX);
  const fullDescription = sanitizeString(input.fullDescription, VALIDATION_LIMITS.PROJECT.FULL_DESC_MAX);
  const category = sanitizeString(input.category, VALIDATION_LIMITS.PROJECT.CATEGORY_MAX);
  const thumbnailUrl = isSafeHttpUrl(input.thumbnailUrl)
    ? sanitizeString(input.thumbnailUrl, VALIDATION_LIMITS.PROJECT.IMAGE_URL_MAX)
    : '';
  const thumbnailPath = sanitizeString(input.thumbnailPath || '', VALIDATION_LIMITS.PROJECT.PATH_MAX);
  const galleryImages = (input.galleryImages || [])
    .slice(0, VALIDATION_LIMITS.PROJECT.GALLERY_MAX)
    .filter((img) => img.url && isSafeHttpUrl(img.url))
    .map((img) => ({
      url: sanitizeString(img.url, VALIDATION_LIMITS.PROJECT.IMAGE_URL_MAX),
      path: sanitizeString(img.path || '', VALIDATION_LIMITS.PROJECT.PATH_MAX),
    }));
  const technologies = (input.technologies || [])
    .map((t) => sanitizeString(t, VALIDATION_LIMITS.PROJECT.TECH_ITEM_MAX))
    .filter(Boolean)
    .slice(0, VALIDATION_LIMITS.PROJECT.TECH_MAX_COUNT);
  const liveUrl = isSafeHttpUrl(input.liveUrl)
    ? sanitizeString(input.liveUrl, VALIDATION_LIMITS.PROJECT.URL_MAX)
    : '';
  const githubUrl = isSafeHttpUrl(input.githubUrl)
    ? sanitizeString(input.githubUrl, VALIDATION_LIMITS.PROJECT.URL_MAX)
    : '';
  const projectDate = sanitizeString(input.projectDate || '2026', VALIDATION_LIMITS.PROJECT.DATE_MAX);

  return {
    title,
    slug,
    shortDescription,
    fullDescription,
    category,
    thumbnailUrl,
    thumbnailPath,
    galleryImages,
    technologies,
    liveUrl,
    githubUrl,
    featured: Boolean(input.featured),
    status: input.status,
    projectDate,
  };
}

export function subscribePublicProjects(
  onData: (projects: Project[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const q = query(
    collection(db, COLLECTION),
    where('status', 'in', ['Completed', 'In Progress', 'Live']),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => mapProjectDoc(d.id, d.data()));
      list.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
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

export function subscribeAdminProjects(
  onData: (projects: Project[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    collection(db, COLLECTION),
    (snapshot) => {
      const list = snapshot.docs.map((d) => mapProjectDoc(d.id, d.data()));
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

export async function getProjectById(projectId: string): Promise<Project | null> {
  const path = `${COLLECTION}/${projectId}`;
  try {
    const snap = await getDoc(doc(db, COLLECTION, projectId));
    if (!snap.exists()) return null;
    return mapProjectDoc(snap.id, snap.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createProject(input: ProjectInput, customId?: string): Promise<string> {
  const sanitized = sanitizeProjectPayload(input);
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

export async function updateProject(projectId: string, input: ProjectInput): Promise<void> {
  const path = `${COLLECTION}/${projectId}`;
  const sanitized = sanitizeProjectPayload(input);
  try {
    await updateDoc(doc(db, COLLECTION, projectId), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProject(project: Project): Promise<void> {
  const path = `${COLLECTION}/${project.id}`;
  // Clean up associated uploaded images from Firebase Storage
  const cleanupTasks: Promise<void>[] = [];
  if (project.thumbnailPath) {
    cleanupTasks.push(deleteStorageFile(project.thumbnailPath));
  }
  for (const img of project.galleryImages || []) {
    if (img.path) {
      cleanupTasks.push(deleteStorageFile(img.path));
    }
  }
  await Promise.allSettled(cleanupTasks);

  try {
    await deleteDoc(doc(db, COLLECTION, project.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
