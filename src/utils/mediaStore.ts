import { MediaAssetItem, MediaKind, MediaPlacement } from '../types';

const DB_NAME = 'vuvisuals_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'media_blobs';

export interface StoredLocalMediaRecord {
  id: string;
  name: string;
  kind: MediaKind;
  placement: MediaPlacement;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  blob: Blob;
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveLocalMediaFile(
  file: File,
  placement: MediaPlacement
): Promise<{ item: MediaAssetItem; objectUrl: string }> {
  const kind: MediaKind = file.type.startsWith('video/') ? 'video' : 'image';
  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const createdAt = new Date().toISOString();

  const record: StoredLocalMediaRecord = {
    id,
    name: file.name,
    kind,
    placement,
    mimeType: file.type,
    sizeBytes: file.size,
    createdAt,
    blob: file,
  };

  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Even if IndexedDB is blocked in private mode, keep working in current session
  }

  const objectUrl = URL.createObjectURL(file);
  const item: MediaAssetItem = {
    id,
    name: file.name,
    kind,
    placement,
    ref: `local:${id}`,
    sizeBytes: file.size,
    source: 'uploaded',
    createdAt,
  };

  return { item, objectUrl };
}

export async function loadAllLocalMedia(): Promise<{
  items: MediaAssetItem[];
  objectUrls: Record<string, string>;
}> {
  try {
    const db = await openMediaDb();
    const records = await new Promise<StoredLocalMediaRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as StoredLocalMediaRecord[]) || []);
      req.onerror = () => reject(req.error);
    });

    const objectUrls: Record<string, string> = {};
    const items: MediaAssetItem[] = records
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      .map((rec) => {
        objectUrls[rec.id] = URL.createObjectURL(rec.blob);
        return {
          id: rec.id,
          name: rec.name,
          kind: rec.kind,
          placement: rec.placement,
          ref: `local:${rec.id}`,
          sizeBytes: rec.sizeBytes,
          source: 'uploaded',
          createdAt: rec.createdAt,
        };
      });

    return { items, objectUrls };
  } catch {
    return { items: [], objectUrls: {} };
  }
}

export async function deleteLocalMediaFile(id: string): Promise<void> {
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore if unavailable
  }
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
