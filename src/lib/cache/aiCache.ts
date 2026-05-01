const DB_NAME = 'matchpulse-ai';
const STORE_NAME = 'analyses';
const TTL = 1000 * 60 * 60 * 24; // 24 часа

export type AICacheEntry = {
  key: string;
  chunks: { id: string; type: 'text' | 'widget'; content: any }[];
  completedAt: number;
};

async function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getCached(key: string): Promise<AICacheEntry | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const entry = req.result;
        if (!entry || Date.now() - entry.completedAt > TTL) resolve(null);
        else resolve(entry);
      };
      req.onerror = () => reject(req.error);
    });
  } catch { return null; }
}

export async function setCache(key: string, chunks: AICacheEntry['chunks']): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  tx.objectStore(STORE_NAME).put({ key, chunks, completedAt: Date.now() });
}