/**
 * IndexedDB Wrapper for Shop Manager
 * Zero dependencies, fast, persistent offline storage.
 */

const DB = {
  dbName: 'ShopManagerDB',
  dbVersion: 1,
  db: null,

  async open() {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // 1. Settings store (single document 'current_settings')
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' });
        }

        // 2. Inventory store
        if (!db.objectStoreNames.contains('inventory')) {
          const invStore = db.createObjectStore('inventory', { keyPath: 'id' });
          invStore.createIndex('category', 'category', { unique: false });
          invStore.createIndex('sku', 'sku', { unique: false });
          invStore.createIndex('name', 'name', { unique: false });
        }

        // 3. Sales store
        if (!db.objectStoreNames.contains('sales')) {
          const salesStore = db.createObjectStore('sales', { keyPath: 'id' });
          salesStore.createIndex('createdAt', 'createdAt', { unique: false });
          salesStore.createIndex('paymentMethod', 'paymentMethod', { unique: false });
        }

        // 4. Invoices store
        if (!db.objectStoreNames.contains('invoices')) {
          const invStore = db.createObjectStore('invoices', { keyPath: 'id' });
          invStore.createIndex('invoiceNumber', 'invoiceNumber', { unique: true });
          invStore.createIndex('status', 'status', { unique: false });
          invStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        // 5. Payments store
        if (!db.objectStoreNames.contains('payments')) {
          const payStore = db.createObjectStore('payments', { keyPath: 'id' });
          payStore.createIndex('invoiceId', 'invoiceId', { unique: false });
          payStore.createIndex('receivedAt', 'receivedAt', { unique: false });
        }
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve(this.db);
      };

      request.onerror = (event) => {
        console.error('IndexedDB open error:', event.target.error);
        reject(event.target.error);
      };
    });
  },

  async _getStore(storeName, mode = 'readonly') {
    const db = await this.open();
    const tx = db.transaction(storeName, mode);
    return tx.objectStore(storeName);
  },

  async put(storeName, data) {
    if (!data.id) data.id = this.generateId();
    data.updatedAt = new Date().toISOString();

    return new Promise(async (resolve, reject) => {
      try {
        const store = await this._getStore(storeName, 'readwrite');
        const req = store.put(data);
        req.onsuccess = () => {
          if (window.DriveSync && typeof window.DriveSync.triggerAutoSync === 'function') {
            window.DriveSync.triggerAutoSync();
          }
          resolve(data);
        };
        req.onerror = (e) => reject(e.target.error);
      } catch (err) {
        reject(err);
      }
    });
  },

  async get(storeName, id) {
    return new Promise(async (resolve, reject) => {
      try {
        const store = await this._getStore(storeName, 'readonly');
        const req = store.get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = (e) => reject(e.target.error);
      } catch (err) {
        reject(err);
      }
    });
  },

  async getAll(storeName) {
    return new Promise(async (resolve, reject) => {
      try {
        const store = await this._getStore(storeName, 'readonly');
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = (e) => reject(e.target.error);
      } catch (err) {
        reject(err);
      }
    });
  },

  async delete(storeName, id) {
    // Track deleted IDs for inventory so sync does not revive them
    if (storeName === 'inventory') {
      try {
        const deletedIds = JSON.parse(localStorage.getItem('biztrack_deleted_inventory_ids') || '[]');
        if (!deletedIds.includes(id)) {
          deletedIds.push(id);
          localStorage.setItem('biztrack_deleted_inventory_ids', JSON.stringify(deletedIds));
        }
      } catch (e) {}
    }

    return new Promise(async (resolve, reject) => {
      try {
        const store = await this._getStore(storeName, 'readwrite');
        const req = store.delete(id);
        req.onsuccess = () => {
          if (window.DriveSync && typeof window.DriveSync.triggerAutoSync === 'function') {
            window.DriveSync.triggerAutoSync();
          }
          resolve(true);
        };
        req.onerror = (e) => reject(e.target.error);
      } catch (err) {
        reject(err);
      }
    });
  },

  async count(storeName) {
    return new Promise(async (resolve, reject) => {
      try {
        const store = await this._getStore(storeName, 'readonly');
        const req = store.count();
        req.onsuccess = () => resolve(req.result || 0);
        req.onerror = (e) => reject(e.target.error);
      } catch (err) {
        reject(err);
      }
    });
  },

  async query(storeName, indexName, value) {
    return new Promise(async (resolve, reject) => {
      try {
        const store = await this._getStore(storeName, 'readonly');
        const index = store.index(indexName);
        const req = index.getAll(value);
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = (e) => reject(e.target.error);
      } catch (err) {
        reject(err);
      }
    });
  },

  async clear(storeName) {
    return new Promise(async (resolve, reject) => {
      try {
        const store = await this._getStore(storeName, 'readwrite');
        const req = store.clear();
        req.onsuccess = () => resolve(true);
        req.onerror = (e) => reject(e.target.error);
      } catch (err) {
        reject(err);
      }
    });
  },

  generateId() {
    if (window.crypto && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  },

  async getShopSettings() {
    const settings = await this.get('settings', 'current_settings');
    if (!settings) {
      return {
        id: 'current_settings',
        shopName: 'My Retail Shop',
        ownerName: '',
        phone: '',
        address: '',
        gstNumber: '',
        logo: null,
        shopType: 'general',
        currency: '₹',
        categories: ['General'],
        units: ['Pieces (pcs)', 'Packets (pkt)', 'Boxes (box)'],
        invoicePrefix: 'INV',
        nextInvoiceNum: 1001,
        isConfigured: false
      };
    }
    return settings;
  },

  async saveShopSettings(settings) {
    settings.id = 'current_settings';
    return await this.put('settings', settings);
  },

  async exportAll() {
    const stores = ['settings', 'inventory', 'sales', 'invoices', 'payments'];
    const exportData = {
      app: 'BizTrack',
      version: 2,
      exportedAt: new Date().toISOString(),
      deletedItemIds: JSON.parse(localStorage.getItem('biztrack_deleted_inventory_ids') || '[]'),
      data: {}
    };

    for (const store of stores) {
      exportData.data[store] = await this.getAll(store);
    }
    return exportData;
  },

  async importAll(importedObject) {
    if (!importedObject || !importedObject.data) {
      throw new Error('Invalid backup file format');
    }

    if (Array.isArray(importedObject.deletedItemIds)) {
      try {
        const existing = JSON.parse(localStorage.getItem('biztrack_deleted_inventory_ids') || '[]');
        const mergedDeleted = [...new Set([...existing, ...importedObject.deletedItemIds])];
        localStorage.setItem('biztrack_deleted_inventory_ids', JSON.stringify(mergedDeleted));
      } catch (e) {}
    }

    const stores = ['settings', 'inventory', 'sales', 'invoices', 'payments'];
    for (const store of stores) {
      if (Array.isArray(importedObject.data[store])) {
        await this.clear(store);
        const st = await this._getStore(store, 'readwrite');
        for (const item of importedObject.data[store]) {
          st.put(item);
        }
      }
    }
    return true;
  }
};

window.DB = DB;

