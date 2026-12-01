import { collection, deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';
import { db, storage } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';
import { validateImageFile } from '../utils/validation';

export interface UploadResult {
  url: string;
  path: string;
  backend: 'firebase-storage' | 'firestore-media';
}

const mediaMemoryCache = new Map<string, string>();
let storageBucketAvailable: boolean | null = null;

export function getCachedMediaUrl(url: string): string {
  return mediaMemoryCache.get(url) || '';
}

async function isFirebaseStorageBucketReady(): Promise<boolean> {
  if (storageBucketAvailable !== null) {
    return storageBucketAvailable;
  }
  const bucket = firebaseConfig.storageBucket;
  if (!bucket) {
    storageBucketAvailable = false;
    return false;
  }
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);
    const res = await fetch(
      `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket)}/o?maxResults=1`,
      { method: 'GET', signal: controller.signal },
    );
    window.clearTimeout(timer);
    // 404 means Storage bucket is not provisioned/enabled yet
    storageBucketAvailable = res.status !== 404;
    return storageBucketAvailable;
  } catch {
    storageBucketAvailable = false;
    return false;
  }
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode the selected image file.'));
    };
    img.src = objectUrl;
  });
}

async function compressImageToDataUrl(
  file: File,
  maxWidth = 1280,
  maxDataUrlBytes = 650000,
): Promise<{ dataUrl: string; mimeType: 'image/webp' | 'image/jpeg' | 'image/png'; sizeBytes: number }> {
  const img = await loadImageFromFile(file);
  const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
  const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale));
  const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image processing.');
  }
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const candidateTypes: Array<'image/webp' | 'image/jpeg'> = ['image/webp', 'image/jpeg'];
  const qualities = [0.85, 0.72, 0.58, 0.45];

  for (const mimeType of candidateTypes) {
    for (const quality of qualities) {
      const dataUrl = canvas.toDataURL(mimeType, quality);
      if (dataUrl.startsWith(`data:${mimeType};base64,`) && dataUrl.length <= maxDataUrlBytes) {
        return { dataUrl, mimeType, sizeBytes: dataUrl.length };
      }
    }
  }

  // Fallback scale-down pass for high-resolution screenshots
  const smallCanvas = document.createElement('canvas');
  smallCanvas.width = Math.max(1, Math.round(targetWidth * 0.6));
  smallCanvas.height = Math.max(1, Math.round(targetHeight * 0.6));
  const smallCtx = smallCanvas.getContext('2d');
  if (smallCtx) {
    smallCtx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
    const dataUrl = smallCanvas.toDataURL('image/jpeg', 0.65);
    if (dataUrl.startsWith('data:image/jpeg;base64,') && dataUrl.length <= maxDataUrlBytes) {
      return { dataUrl, mimeType: 'image/jpeg', sizeBytes: dataUrl.length };
    }
  }

  throw new Error('Image is still too large after optimization. Please choose a smaller screenshot.');
}

async function uploadToFirebaseStorage(
  file: File,
  storagePath: string,
  onProgress?: (percent: number) => void,
): Promise<string> {
  const storageRef = ref(storage, storagePath);

  return new Promise<string>((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type || 'image/jpeg',
      cacheControl: 'public,max-age=31536000',
    });

    let settled = false;
    const timeoutId = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        uploadTask.cancel();
        reject(new Error('storage/timeout'));
      }
    }, 6000);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.bytesTransferred > 0) {
          window.clearTimeout(timeoutId);
        }
        if (onProgress && snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 85);
          onProgress(pct);
        }
      },
      (error) => {
        window.clearTimeout(timeoutId);
        if (!settled) {
          settled = true;
          reject(error);
        }
      },
      async () => {
        window.clearTimeout(timeoutId);
        if (settled) return;
        settled = true;
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          if (onProgress) onProgress(100);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      },
    );
  });
}

export async function uploadPortfolioImage(
  file: File,
  folder: 'projects' | 'profile',
  entityId: string,
  onProgress?: (percent: number) => void,
): Promise<UploadResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const safeExt = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const uniqueName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
  const storagePath =
    folder === 'projects'
      ? `portfolio/projects/${entityId}/${uniqueName}`
      : `portfolio/profile/${uniqueName}`;

  if (onProgress) onProgress(15);
  const bucketReady = await isFirebaseStorageBucketReady();

  if (bucketReady) {
    try {
      const url = await uploadToFirebaseStorage(file, storagePath, onProgress);
      return { url, path: storagePath, backend: 'firebase-storage' };
    } catch {
      storageBucketAvailable = false;
    }
  }

  // Persist optimized raster image directly in Firestore /media/{mediaId}
  if (onProgress) onProgress(45);
  const compressed = await compressImageToDataUrl(file);
  if (onProgress) onProgress(75);

  const mediaRef = doc(collection(db, 'media'));
  const docPath = `media/${mediaRef.id}`;

  try {
    await setDoc(mediaRef, {
      dataUrl: compressed.dataUrl,
      mimeType: compressed.mimeType,
      sizeBytes: compressed.sizeBytes,
      createdAt: serverTimestamp(),
    });
  } catch (firestoreErr) {
    handleFirestoreError(firestoreErr, OperationType.CREATE, docPath);
  }

  const mediaUrl = `firestore-media://${mediaRef.id}`;
  mediaMemoryCache.set(mediaUrl, compressed.dataUrl);
  if (onProgress) onProgress(100);

  return {
    url: mediaUrl,
    path: docPath,
    backend: 'firestore-media',
  };
}

export async function resolvePortfolioImageUrl(url: string): Promise<string> {
  if (!url) return '';
  if (!url.startsWith('firestore-media://')) {
    return url;
  }
  const cached = mediaMemoryCache.get(url);
  if (cached) return cached;

  const mediaId = url.replace('firestore-media://', '').trim();
  if (!mediaId) return '';

  try {
    const snap = await getDoc(doc(db, 'media', mediaId));
    if (snap.exists()) {
      const dataUrl = String(snap.data()?.dataUrl || '');
      if (dataUrl) {
        mediaMemoryCache.set(url, dataUrl);
        return dataUrl;
      }
    }
  } catch (err) {
    console.warn('Could not load media asset:', mediaId, err);
  }
  return '';
}

export async function deleteStorageFile(path: string): Promise<void> {
  if (!path) return;

  if (path.startsWith('media/')) {
    const mediaId = path.replace('media/', '').trim();
    if (!mediaId) return;
    try {
      await deleteDoc(doc(db, 'media', mediaId));
      mediaMemoryCache.delete(`firestore-media://${mediaId}`);
    } catch (error) {
      console.warn('Could not delete media doc:', path, error);
    }
    return;
  }

  if (!path.startsWith('portfolio/')) {
    return;
  }

  try {
    const fileRef = ref(storage, path);
    await deleteObject(fileRef);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code !== 'storage/object-not-found') {
      console.warn('Could not delete old storage asset:', path, error);
    }
  }
}
