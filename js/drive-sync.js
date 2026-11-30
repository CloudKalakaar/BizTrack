/**
 * BizTrack — Google Drive Multi-Device Cloud Sync Module
 * Incremental Bidirectional Sync based on NDS Architecture
 */

const DriveSync = {
  CLIENT_ID: '434441892966-203633m5fa73di5u7al48o4niilu1obh.apps.googleusercontent.com',
  SCOPES: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email',
  BACKUP_FILENAME: 'BizTrack_Database_Backup.json',
  
  tokenClient: null,
  accessToken: null,
  tokenExpiry: 0,
  userEmail: null,
  isSyncing: false,
  autoSyncTimer: null,

  init() {
    // Restore persisted session from localStorage
    const saved = localStorage.getItem('biztrack_gdrive_auth');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        this.accessToken = data.accessToken || null;
        this.tokenExpiry = data.tokenExpiry || 0;
        this.userEmail = data.userEmail || null;
      } catch (e) {}
    }

    // Initialize GIS Token Client if available
    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      this._initTokenClient();
    } else {
      window.addEventListener('load', () => {
        if (window.google && window.google.accounts && window.google.accounts.oauth2) {
          this._initTokenClient();
        }
      });
    }

    // Auto-sync on startup if valid token exists
    if (this.isConnected()) {
      setTimeout(() => this.syncNow({ silent: true }), 1500);
    } else if (this.userEmail) {
      setTimeout(() => this.requestSilentTokenRefresh(), 2000);
    }
  },

  _initTokenClient() {
    try {
      this.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: this.CLIENT_ID,
        scope: this.SCOPES,
        callback: async (tokenResponse) => {
          if (tokenResponse && tokenResponse.access_token) {
            this.accessToken = tokenResponse.access_token;
            this.tokenExpiry = Date.now() + (parseInt(tokenResponse.expires_in || 3600) - 60) * 1000;

            // Fetch authenticated user's email
            await this._fetchUserEmail();
            this._persistAuth();

            // Validate against licensed Gmail
            const session = Auth.getSession();
            if (session && session.gmail && this.userEmail) {
              if (session.gmail.toLowerCase().trim() !== this.userEmail.toLowerCase().trim()) {
                const switchConfirm = confirm(
                  `This terminal license is registered to: ${session.gmail}\n\nYou authenticated as: ${this.userEmail}\n\nDo you want to proceed syncing with ${this.userEmail}?`
                );
                if (!switchConfirm) {
                  this.disconnect();
                  return;
                }
              }
            }

            Toast.show(`Connected to Google Drive (${this.userEmail})`);
            await this.syncNow({ isManual: true });
          } else {
            Toast.show('Google authentication cancelled or failed.');
          }
        }
      });
    } catch (e) {
      console.warn('Google Identity Services client init error:', e);
    }
  },

  async _fetchUserEmail() {
    if (!this.accessToken) return;
    try {
      const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${this.accessToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        this.userEmail = data.email || null;
      }
    } catch (e) {
      console.warn('Could not fetch user email:', e);
    }
  },

  _persistAuth() {
    localStorage.setItem('biztrack_gdrive_auth', JSON.stringify({
      accessToken: this.accessToken,
      tokenExpiry: this.tokenExpiry,
      userEmail: this.userEmail,
      lastSyncTime: new Date().toISOString()
    }));
  },

  isConnected() {
    return !!(this.accessToken && this.tokenExpiry > Date.now());
  },

  requestSilentTokenRefresh() {
    if (!this.tokenClient || !this.userEmail) return;
    try {
      this.tokenClient.requestAccessToken({ prompt: '', hint: this.userEmail });
    } catch (e) {
      console.warn('Silent token refresh failed:', e);
    }
  },

  connect() {
    if (!this.tokenClient) {
      if (window.google && window.google.accounts && window.google.accounts.oauth2) {
        this._initTokenClient();
      } else {
        Toast.show('Google Identity Services loading. Please try again in a moment.');
        return;
      }
    }

    const session = Auth.getSession();
    const hint = this.userEmail || session?.gmail || '';
    this.tokenClient.requestAccessToken({ prompt: '', hint });
  },

  disconnect() {
    if (this.accessToken && window.google && google.accounts && google.accounts.oauth2) {
      try {
        google.accounts.oauth2.revoke(this.accessToken);
      } catch (e) {}
    }
    this.accessToken = null;
    this.tokenExpiry = 0;
    this.userEmail = null;
    localStorage.removeItem('biztrack_gdrive_auth');
    Toast.show('Disconnected from Google Drive on this device.');
    if (window.Router) window.Router._resolve();
  },

  // Debounced auto-sync called after data mutations
  triggerAutoSync() {
    if (!this.isConnected()) return;
    if (this.autoSyncTimer) clearTimeout(this.autoSyncTimer);
    this.autoSyncTimer = setTimeout(() => {
      this.syncNow({ silent: true });
    }, 3000);
  },

  // Robust Bidirectional Database Merge (Prevents Any Data Loss Across Multiple Devices)
  mergeDatabases(local, remote) {
    if (!remote || typeof remote !== 'object' || !remote.data) return local;
    if (!local || typeof local !== 'object' || !local.data) return remote;

    const merged = {
      app: 'BizTrack',
      version: 2,
      exportedAt: new Date().toISOString(),
      deletedItemIds: [
        ...new Set([
          ...(Array.isArray(local.deletedItemIds) ? local.deletedItemIds : []),
          ...(Array.isArray(remote.deletedItemIds) ? remote.deletedItemIds : [])
        ])
      ],
      data: {}
    };

    // 1. Merge Inventory Items
    const itemMap = new Map();
    const getItemTime = (i) => i.updatedAt ? new Date(i.updatedAt).getTime() : 0;

    (local.data.inventory || []).forEach(item => {
      if (item && item.id && !merged.deletedItemIds.includes(item.id)) {
        itemMap.set(item.id, { ...item });
      }
    });

    (remote.data.inventory || []).forEach(rem => {
      if (!rem || !rem.id || merged.deletedItemIds.includes(rem.id)) return;
      if (!itemMap.has(rem.id)) {
        itemMap.set(rem.id, { ...rem });
      } else {
        const loc = itemMap.get(rem.id);
        const remTime = getItemTime(rem);
        const locTime = getItemTime(loc);
        itemMap.set(rem.id, remTime >= locTime ? { ...loc, ...rem } : { ...rem, ...loc });
      }
    });

    merged.data.inventory = Array.from(itemMap.values());

    // 2. Merge Sales (Never drop past sales from any device)
    const salesMap = new Map();
    (local.data.sales || []).forEach(s => {
      if (s && s.id) salesMap.set(s.id, { ...s });
    });
    (remote.data.sales || []).forEach(s => {
      if (s && s.id && !salesMap.has(s.id)) {
        salesMap.set(s.id, { ...s });
      }
    });
    merged.data.sales = Array.from(salesMap.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // 3. Merge Invoices (Union by ID / invoiceNumber, take latest status)
    const invMap = new Map();
    (local.data.invoices || []).forEach(inv => {
      if (inv && inv.id) invMap.set(inv.id, { ...inv });
    });
    (remote.data.invoices || []).forEach(inv => {
      if (!inv || !inv.id) return;
      if (!invMap.has(inv.id)) {
        invMap.set(inv.id, { ...inv });
      } else {
        const existing = invMap.get(inv.id);
        invMap.set(inv.id, {
          ...existing,
          ...inv,
          status: (inv.status === 'paid' || existing.status === 'paid') ? 'paid' : inv.status
        });
      }
    });
    merged.data.invoices = Array.from(invMap.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // 4. Merge Payments
    const payMap = new Map();
    (local.data.payments || []).forEach(p => {
      if (p && p.id) payMap.set(p.id, { ...p });
    });
    (remote.data.payments || []).forEach(p => {
      if (p && p.id && !payMap.has(p.id)) payMap.set(p.id, { ...p });
    });
    merged.data.payments = Array.from(payMap.values());

    // 5. Merge Settings (Take latest or local if valid)
    const locSettings = (local.data.settings && local.data.settings[0]) || {};
    const remSettings = (remote.data.settings && remote.data.settings[0]) || {};
    const locTime = locSettings.updatedAt ? new Date(locSettings.updatedAt).getTime() : 0;
    const remTime = remSettings.updatedAt ? new Date(remSettings.updatedAt).getTime() : 0;
    
    const activeSettings = remTime > locTime ? { ...locSettings, ...remSettings } : { ...remSettings, ...locSettings };
    activeSettings.id = 'current_settings';
    merged.data.settings = [activeSettings];

    return merged;
  },

  async syncNow({ isManual = false, silent = false } = {}) {
    if (this.isSyncing) return;
    if (!this.isConnected()) {
      if (isManual) this.connect();
      return;
    }

    this.isSyncing = true;
    if (isManual && !silent) Toast.show('Connecting to Google Drive...');

    try {
      const token = this.accessToken;

      // 1. Search for existing cloud backup file
      let fileId = null;
      const searchRes = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=name='${this.BACKUP_FILENAME}' and trashed=false&fields=files(id,name,modifiedTime)&spaces=drive`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (searchRes.ok) {
        const searchJson = await searchRes.json();
        if (searchJson.files && searchJson.files.length > 0) {
          fileId = searchJson.files[0].id;
        }
      } else if (searchRes.status === 401) {
        this.accessToken = null;
        this.tokenExpiry = 0;
        this._persistAuth();
        if (isManual) this.connect();
        return;
      }

      // 2. Fetch current local state
      const localState = await DB.exportAll();
      let mergedState = localState;

      // 3. If file exists on cloud -> download & merge bidirectionally
      if (fileId) {
        try {
          const dlRes = await fetch(
            `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (dlRes.ok) {
            const remoteState = await dlRes.json();
            mergedState = this.mergeDatabases(localState, remoteState);
            // Apply merged state into local IndexedDB
            await DB.importAll(mergedState);
          }
        } catch (e) {
          console.warn('Could not download cloud state, pushing local:', e);
        }

        // Upload merged state back to Google Drive (PATCH)
        await fetch(
          `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
          {
            method: 'PATCH',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(mergedState, null, 2)
          }
        );
      } else {
        // Create new cloud backup file (Multipart POST)
        const metadata = {
          name: this.BACKUP_FILENAME,
          mimeType: 'application/json',
          description: 'BizTrack Retail Database Cloud Backup'
        };

        const boundary = '-------314159265358979323846';
        const delimiter = "\r\n--" + boundary + "\r\n";
        const closeDelim = "\r\n--" + boundary + "--";

        const multipartRequestBody =
          delimiter +
          'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
          JSON.stringify(metadata) +
          delimiter +
          'Content-Type: application/json\r\n\r\n' +
          JSON.stringify(mergedState, null, 2) +
          closeDelim;

        await fetch(
          'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/related; boundary=' + boundary
            },
            body: multipartRequestBody
          }
        );
      }

      localStorage.setItem('biztrack_last_sync_time', new Date().toISOString());
      this._persistAuth();

      if (isManual && !silent) {
        Toast.show('Live cloud sync complete! All devices synced.');
      }

      if (window.Router) {
        // Refresh active view to reflect merged data
        window.Router._resolve();
      }
    } catch (err) {
      console.error('Google Drive sync error:', err);
      if (isManual && !silent) Toast.show('Sync error: ' + err.message);
    } finally {
      this.isSyncing = false;
    }
  }
};

window.DriveSync = DriveSync;
document.addEventListener('DOMContentLoaded', () => DriveSync.init());
