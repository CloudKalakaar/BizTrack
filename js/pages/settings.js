/**
 * Settings Page
 * Profile editing, Categories, Google Drive Backup, Language, and Session
 */

Router.register('/settings', async (container) => {
  const session = Auth.getSession();
  const settings = await DB.getShopSettings();

  container.innerHTML = `
    <div style="padding-bottom:80px;">
      ${UI.pageHeader('set_title')}

      <!-- 1. Profile Summary Card -->
      <div class="card" style="margin-bottom:20px; padding:18px; display:flex; align-items:center; gap:16px;">
        <div style="width:64px; height:64px; border-radius:18px; background:var(--bg-elevated); border:1px solid var(--border-color); overflow:hidden; display:flex; align-items:center; justify-content:center; color:var(--text-secondary);">
          ${settings.logo 
            ? `<img src="${settings.logo}" style="width:100%; height:100%; object-fit:cover;" />` 
            : UI.icon('store', 32)
          }
        </div>
        <div style="flex:1;">
          <h2 style="font-size:var(--text-lg); font-weight:700; margin:0;">${settings.shopName}</h2>
          <div style="font-size:var(--text-xs); color:var(--text-secondary); margin-top:2px;">
            ${settings.ownerName ? `${settings.ownerName} • ` : ''}${settings.phone || 'No phone'}
          </div>
          <div style="font-size:var(--text-xs); color:var(--text-tertiary); margin-top:2px;">
            Role: <span style="color:var(--accent-primary); text-transform:uppercase;">${session?.role || 'shop'}</span>
          </div>
        </div>
        ${session?.role === 'shop' ? `
          <button class="btn-secondary" onclick="Router.navigate('/setup')" style="padding:6px 12px; font-size:var(--text-xs);">
            ${t('edit')}
          </button>
        ` : ''}
      </div>

      <!-- 2. Settings Menu List -->
      <div class="card" style="padding:0; overflow:hidden; margin-bottom:20px;">
        
        <!-- Language Switcher -->
        <div class="list-item" style="padding:16px;" onclick="UI.toggleLanguageModal()">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="color:var(--text-secondary); display:flex; align-items:center;">${UI.icon('globe', 20)}</span>
            <div>
              <div style="font-weight:600; font-size:var(--text-sm);">${t('set_language')}</div>
              <div style="font-size:var(--text-xs); color:var(--text-tertiary);">
                ${getCurrentLang() === 'kn' ? 'ಕನ್ನಡ (Kannada)' : 'English'}
              </div>
            </div>
          </div>
          <div style="font-size:var(--text-sm); color:var(--accent-primary);">
            ${getCurrentLang() === 'kn' ? 'ಬದಲಾಯಿಸಿ →' : 'Switch →'}
          </div>
        </div>

        <!-- Google Drive Backup & Sync -->
        <div class="list-item" style="padding:16px; border-top:1px solid var(--border-color);" onclick="openDriveSyncModal()">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="color:var(--text-secondary); display:flex; align-items:center;">${UI.icon('cloud', 20)}</span>
            <div>
              <div style="font-weight:600; font-size:var(--text-sm);">${t('set_drive_sync')}</div>
              <div style="font-size:var(--text-xs); color:var(--text-tertiary);" id="driveSyncSubtitle">
                ${(window.DriveSync && window.DriveSync.isConnected()) ? `Connected (${window.DriveSync.userEmail || session?.gmail})` : (session?.gmail ? `Licensed: ${session.gmail}` : t('set_drive_desc'))}
              </div>
            </div>
          </div>
          <span style="font-size:var(--text-xs);" class="badge ${(window.DriveSync && window.DriveSync.isConnected()) ? 'badge-success' : 'badge-info'}">
            ${(window.DriveSync && window.DriveSync.isConnected()) ? 'Synced' : 'Manage'}
          </span>
        </div>

        <!-- Categories & Customization -->
        ${session?.role === 'shop' ? `
          <div class="list-item" style="padding:16px; border-top:1px solid var(--border-color);" onclick="openCategoryManagerModal()">
            <div style="display:flex; align-items:center; gap:12px;">
              <span style="color:var(--text-secondary); display:flex; align-items:center;">${UI.icon('folder', 20)}</span>
              <div>
                <div style="font-weight:600; font-size:var(--text-sm);">${t('set_categories')}</div>
                <div style="font-size:var(--text-xs); color:var(--text-tertiary);">
                  ${(settings.categories || []).length} active categories
                </div>
              </div>
            </div>
            <span>→</span>
          </div>
        ` : ''}

        <!-- Manual JSON Backup Export -->
        <div class="list-item" style="padding:16px; border-top:1px solid var(--border-color);" onclick="downloadLocalBackup()">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="color:var(--text-secondary); display:flex; align-items:center;">${UI.icon('download', 20)}</span>
            <div>
              <div style="font-weight:600; font-size:var(--text-sm);">Export Local Backup (.json)</div>
              <div style="font-size:var(--text-xs); color:var(--text-tertiary);">Download a full snapshot of all records</div>
            </div>
          </div>
          <span style="font-size:var(--text-xs);" class="badge badge-info">Download</span>
        </div>

        <!-- Manual JSON Backup Import -->
        <div class="list-item" style="padding:16px; border-top:1px solid var(--border-color);" onclick="document.getElementById('importBackupInput').click()">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="color:var(--text-secondary); display:flex; align-items:center;">${UI.icon('upload', 20)}</span>
            <div>
              <div style="font-weight:600; font-size:var(--text-sm);">Restore from Backup File</div>
              <div style="font-size:var(--text-xs); color:var(--text-tertiary);">Restore data from a previously downloaded .json</div>
            </div>
          </div>
          <span style="font-size:var(--text-xs);" class="badge badge-warning">Restore</span>
        </div>
        <input type="file" id="importBackupInput" accept=".json" style="display:none;" onchange="importLocalBackup(this)" />

        <!-- Sync GitHub Updates -->
        <div class="list-item" style="padding:16px; border-top:1px solid var(--border-color);" onclick="AppUpdate.syncLatestCode(this)">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="color:var(--text-secondary); display:flex; align-items:center;">${UI.icon('refresh', 20)}</span>
            <div>
              <div style="font-weight:600; font-size:var(--text-sm);">${t('set_check_updates')}</div>
              <div style="font-size:var(--text-xs); color:var(--text-tertiary);">${t('set_check_updates_desc')}</div>
            </div>
          </div>
          <span style="font-size:var(--text-xs);" class="badge badge-success">Sync Now</span>
        </div>

      </div>

      <!-- App Info & Logout -->
      <div class="card" style="margin-bottom:20px; padding:18px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <div style="display:flex; align-items:center; gap:12px;">
            <div style="width:36px; height:36px; border-radius:10px; background:#1A1A1A; display:flex; align-items:center; justify-content:center; padding:4px;">
              <img src="assets/icons/icon.svg" style="width:100%; height:100%; object-fit:contain;" />
            </div>
            <div>
              <div style="font-weight:800; font-size:var(--text-base); color:#FFFFFF;">
                Biz<span style="color:var(--accent-primary);">Track</span>
              </div>
              <div style="font-size:var(--text-xs); color:var(--text-secondary);">${APP_CONFIG.tagline}</div>
              <div style="font-size:0.65rem; color:var(--text-tertiary);">v${APP_CONFIG.version} • PWA Offline Ready</div>
            </div>
          </div>
          <span class="badge badge-success">Active</span>
        </div>

        <button 
          class="btn-danger" 
          onclick="confirmLogout()" 
          style="width:100%; height:44px; margin-top:8px; font-weight:600; display:flex; align-items:center; justify-content:center; gap:8px;"
        >
          ${UI.icon('logout', 18)}
          <span>${t('set_logout')}</span>
        </button>
      </div>

      <!-- Category Management Bottom Sheet -->
      ${UI.bottomSheet('categoryManagerModal', t('set_categories'), `
        <div style="margin-bottom:16px;">
          <div class="input-group" style="margin-bottom:12px; display:flex; gap:8px; flex-direction:row;">
            <input type="text" id="newCategoryInput" class="input-field" placeholder="New category name..." style="flex:1;" />
            <button class="btn-primary" onclick="addNewCategory()" style="padding:0 18px;">Add</button>
          </div>
          <div id="categoryManageList" style="display:flex; flex-wrap:wrap; gap:8px;">
            <!-- dynamic chips -->
          </div>
        </div>
      `)}

      <!-- Drive Sync Bottom Sheet -->
      ${UI.bottomSheet('driveSyncModal', t('set_drive_sync'), `
        <div id="driveSyncModalContent" style="text-align:center; padding:12px 0 20px;">
          <!-- dynamically rendered by openDriveSyncModal -->
        </div>
      `)}

    </div>
  `;
});

async function downloadLocalBackup() {
  try {
    const backup = await DB.exportAll();
    const jsonStr = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shop-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    Toast.show('Backup downloaded successfully!');
  } catch (err) {
    Toast.show('Export failed: ' + err.message);
  }
}

async function importLocalBackup(input) {
  const file = input.files[0];
  if (!file) return;

  if (!confirm('Restoring will replace your current local data with the backup file. Proceed?')) {
    input.value = '';
    return;
  }

  try {
    const text = await file.text();
    const data = JSON.parse(text);
    await DB.importAll(data);
    Toast.show('Backup restored successfully!');
    input.value = '';
    setTimeout(() => Router.navigate('/dashboard'), 1000);
  } catch (err) {
    Toast.show('Restore failed: ' + err.message);
    input.value = '';
  }
}

async function openCategoryManagerModal() {
  const settings = await DB.getShopSettings();
  renderCategoryChips(settings.categories || []);
  UI.openSheet('categoryManagerModal');
}

function renderCategoryChips(categories) {
  const listEl = document.getElementById('categoryManageList');
  if (!listEl) return;
  listEl.innerHTML = categories.map(cat => `
    <span class="tag" style="background:var(--bg-card); border:1px solid var(--border-color); padding:6px 12px; font-size:var(--text-xs); display:flex; align-items:center; gap:8px;">
      <span>${cat}</span>
      <span onclick="removeCategory('${cat}')" style="cursor:pointer; color:var(--accent-danger); font-weight:bold;">✕</span>
    </span>
  `).join('');
}

async function addNewCategory() {
  const input = document.getElementById('newCategoryInput');
  const val = input.value.trim();
  if (!val) return;

  const settings = await DB.getShopSettings();
  if (!settings.categories) settings.categories = [];
  if (!settings.categories.includes(val)) {
    settings.categories.push(val);
    await DB.saveShopSettings(settings);
    renderCategoryChips(settings.categories);
    Toast.show('Category added');
  }
  input.value = '';
}

async function removeCategory(cat) {
  const settings = await DB.getShopSettings();
  settings.categories = (settings.categories || []).filter(c => c !== cat);
  await DB.saveShopSettings(settings);
  renderCategoryChips(settings.categories);
  Toast.show('Category removed');
}

function openDriveSyncModal() {
  const container = document.getElementById('driveSyncModalContent');
  if (!container) return;

  const session = Auth.getSession();
  const isConnected = window.DriveSync && window.DriveSync.isConnected();
  const activeEmail = (window.DriveSync && window.DriveSync.userEmail) || session?.gmail || 'Not connected';
  const lastSync = localStorage.getItem('biztrack_last_sync_time');
  const lastSyncText = lastSync ? UI.formatDate(lastSync) + ' ' + UI.formatTime(lastSync) : 'Never';

  container.innerHTML = `
    <div style="margin-bottom:12px; color:var(--accent-primary);">
      ${UI.icon('cloud', 44)}
    </div>
    <h3 style="font-size:var(--text-base); font-weight:700; margin-bottom:8px;">
      Google Drive Multi-Device Sync
    </h3>
    <p style="font-size:var(--text-xs); color:var(--text-secondary); line-height:1.5; max-width:320px; margin:0 auto 16px;">
      Sync sales, inventory, and invoices to your personal Google Drive. Login with the same Gmail from any mobile or desktop to get all data live.
    </p>

    <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:var(--radius-md); padding:14px; margin-bottom:20px; text-align:left;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <span style="font-size:var(--text-xs); color:var(--text-tertiary);">Status:</span>
        <span class="badge ${isConnected ? 'badge-success' : 'badge-warning'}">
          ${isConnected ? 'Connected & Auto-Syncing' : 'Not Connected'}
        </span>
      </div>
      <div style="margin-bottom:8px;">
        <div style="font-size:var(--text-xs); color:var(--text-tertiary);">Sync Account:</div>
        <div style="font-weight:700; font-family:var(--font-mono); font-size:var(--text-sm); color:var(--accent-info); word-break:break-all;">
          ${activeEmail}
        </div>
      </div>
      <div>
        <div style="font-size:var(--text-xs); color:var(--text-tertiary);">Last Cloud Sync:</div>
        <div style="font-size:var(--text-xs); color:var(--text-secondary);">
          ${lastSyncText}
        </div>
      </div>
    </div>

    <div style="display:flex; flex-direction:column; gap:10px;">
      ${isConnected ? `
        <button class="btn-primary" onclick="performDriveSync()" style="height:48px; display:flex; align-items:center; justify-content:center; gap:8px;">
          ${UI.icon('refresh', 18)}
          <span>Sync Now (Bidirectional Merge)</span>
        </button>
        <button class="btn-secondary" onclick="disconnectDriveSync()" style="height:40px; color:var(--accent-danger);">
          Disconnect Google Drive
        </button>
      ` : `
        <button class="btn-primary" onclick="connectDriveSync()" style="height:48px; display:flex; align-items:center; justify-content:center; gap:8px;">
          ${UI.icon('cloud', 18)}
          <span>Connect Google Drive</span>
        </button>
      `}
      <button class="btn-secondary" onclick="UI.closeSheet('driveSyncModal')" style="height:44px;">
        ${t('close')}
      </button>
    </div>
  `;

  UI.openSheet('driveSyncModal');
}

async function connectDriveSync() {
  if (window.DriveSync) {
    window.DriveSync.connect();
    UI.closeSheet('driveSyncModal');
  } else {
    Toast.show('Google Identity Services not ready.');
  }
}

async function performDriveSync() {
  if (window.DriveSync) {
    await window.DriveSync.syncNow({ isManual: true });
    openDriveSyncModal(); // refresh status in open modal
  }
}

function disconnectDriveSync() {
  if (confirm('Disconnect Google Drive sync on this device?')) {
    if (window.DriveSync) window.DriveSync.disconnect();
    openDriveSyncModal();
  }
}

function confirmLogout() {
  if (confirm('Disconnect this terminal? You will need your license key to re-enter.')) {
    Auth.logout();
  }
}
