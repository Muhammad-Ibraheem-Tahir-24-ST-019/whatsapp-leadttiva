/**
 * Leadttiva Offline Database Manager (IndexedDB Persistence Layer)
 * Serves as a robust failover/secondary persistence system for Firebase Firestore.
 * Handles client-side CRUD and stores user-authored CRM records, business items,
 * watchlists, and AI memories locally.
 */

const DB_NAME = 'LeadttivaOfflineDB';
const DB_VERSION = 1;

export class OfflineDatabaseManager {
  private static db: IDBDatabase | null = null;

  /**
   * Initialize IndexedDB database
   */
  public static init(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (this.db) {
        return resolve(this.db);
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Store for CRM Leads
        if (!db.objectStoreNames.contains('leads')) {
          db.createObjectStore('leads', { keyPath: 'id' });
        }

        // Store for Discover/Scraped Businesses
        if (!db.objectStoreNames.contains('businesses')) {
          db.createObjectStore('businesses', { keyPath: 'id' });
        }

        // Store for Market Watchlist (single document representation)
        if (!db.objectStoreNames.contains('watchlist')) {
          db.createObjectStore('watchlist', { keyPath: 'id' });
        }

        // Store for AI Personalization / User Memory
        if (!db.objectStoreNames.contains('userMemory')) {
          db.createObjectStore('userMemory', { keyPath: 'id' });
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        console.log('Leadttiva IndexedDB storage initialized successfully.');
        resolve(this.db);
      };

      request.onerror = (event) => {
        console.error('Leadttiva IndexedDB initialization failed:', (event.target as IDBOpenDBRequest).error);
        reject((event.target as IDBOpenDBRequest).error);
      };
    });
  }

  /**
   * Get all items from a given object store
   */
  public static async getAll<T>(storeName: 'leads' | 'businesses' | 'watchlist' | 'userMemory'): Promise<T[]> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result as T[]);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  /**
   * Get a single item by ID
   */
  public static async getOne<T>(storeName: 'leads' | 'businesses' | 'watchlist' | 'userMemory', id: string): Promise<T | null> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);

      request.onsuccess = () => {
        resolve((request.result as T) || null);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  /**
   * Save (insert or update) an item in a given store
   */
  public static async save<T>(storeName: 'leads' | 'businesses' | 'watchlist' | 'userMemory', item: T): Promise<T> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(item);

      request.onsuccess = () => {
        resolve(item);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  /**
   * Bulk save multiple items into a store
   */
  public static async bulkSave<T>(storeName: 'leads' | 'businesses' | 'watchlist' | 'userMemory', items: T[]): Promise<T[]> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);

      transaction.oncomplete = () => {
        resolve(items);
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      items.forEach((item) => {
        store.put(item);
      });
    });
  }

  /**
   * Delete an item by ID from a store
   */
  public static async delete(storeName: 'leads' | 'businesses' | 'watchlist' | 'userMemory', id: string): Promise<string> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => {
        resolve(id);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  /**
   * Clear an entire object store
   */
  public static async clearStore(storeName: 'leads' | 'businesses' | 'watchlist' | 'userMemory'): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }
}
