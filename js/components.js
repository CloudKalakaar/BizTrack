/**
 * CRED-style Reusable UI Components
 */

const UI = {
  icon(name, size = 18, strokeWidth = 2) {
    const icons = {
      refresh: `<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>`,
      settings: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>`,
      globe: `<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>`,
      dashboard: `<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>`,
      package: `<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>`,
      plus: `<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`,
      receipt: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>`,
      store: `<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>`,
      key: `<path d="M21 2l-2 2m-1.5 1.5L14 9l-1.5-1.5-1.5 1.5 1.5 1.5-3 3a5.5 5.5 0 1 1-1.41-1.41l3-3 1.5 1.5 1.5-1.5-1.5-1.5 3.5-3.5z"/>`,
      shield: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>`,
      sales: `<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>`,
      alert: `<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`,
      check: `<polyline points="20 6 9 17 4 12"/>`,
      cash: `<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><line x1="6" y1="12" x2="6.01" y2="12"/><line x1="18" y1="12" x2="18.01" y2="12"/>`,
      qr: `<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><line x1="7" y1="7" x2="7.01" y2="7"/><line x1="17" y1="7" x2="17.01" y2="7"/><line x1="7" y1="17" x2="7.01" y2="17"/><line x1="17" y1="17" x2="17.01" y2="17"/>`,
      card: `<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>`,
      split: `<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><line x1="6" y1="9" x2="6" y2="21"/>`,
      print: `<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>`,
      whatsapp: `<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>`,
      cloud: `<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>`,
      download: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>`,
      upload: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>`,
      folder: `<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>`,
      logout: `<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>`,
      trash: `<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>`,
      edit: `<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>`,
      search: `<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>`,
      arrowRight: `<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`,
      arrowLeft: `<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>`,
      close: `<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`,
      copy: `<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
      camera: `<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>`,
      lock: `<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
      user: `<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>`
    };

    const path = icons[name] || icons.settings;
    return `
      <svg class="ui-icon ui-icon-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle;">
        ${path}
      </svg>
    `;
  },

  statCard(icon, value, labelKey, colorClass = '') {
    return `
      <div class="stat-card ${colorClass}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span style="font-size:1.4rem; color:var(--text-secondary);">${icon}</span>
          <span class="badge badge-info" style="font-size:0.65rem;">LIVE</span>
        </div>
        <div class="value">${value}</div>
        <div class="label">${t(labelKey)}</div>
      </div>
    `;
  },

  pageHeader(titleKey, { back = false, rightIcon = null, rightAction = null, subtitle = null } = {}) {
    return `
      <header class="page-header">
        <div style="display:flex; align-items:center; gap:12px;">
          ${back ? `<button class="btn-icon" onclick="window.history.back()" title="${t('back')}">${UI.icon('arrowLeft', 18)}</button>` : ''}
          <div>
            <h1 class="page-title">${t(titleKey)}</h1>
            ${subtitle ? `<div style="font-size:var(--text-xs); color:var(--text-tertiary);">${subtitle}</div>` : ''}
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          ${rightIcon ? `<button class="btn-icon" onclick="${rightAction || ''}">${rightIcon}</button>` : ''}
          <button class="btn-icon" onclick="AppUpdate.syncLatestCode(this)" title="Sync latest code from GitHub Pages">${UI.icon('refresh', 18)}</button>
          <button class="btn-icon" onclick="UI.toggleLanguageModal()" title="Language / ಭಾಷೆ">${UI.icon('globe', 18)}</button>
        </div>
      </header>
    `;
  },

  bottomSheet(id, title, contentHtml) {
    return `
      <div id="${id}-overlay" class="bottom-sheet-overlay" onclick="UI.closeSheet('${id}')"></div>
      <div id="${id}" class="bottom-sheet">
        <div class="bottom-sheet-handle"></div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <h2 style="font-size:var(--text-lg); font-weight:600;">${title}</h2>
          <button class="btn-icon" onclick="UI.closeSheet('${id}')" style="display:flex; align-items:center; justify-content:center;">${UI.icon('close', 18)}</button>
        </div>
        <div class="bottom-sheet-body">
          ${contentHtml}
        </div>
      </div>
    `;
  },

  openSheet(id) {
    const overlay = document.getElementById(`${id}-overlay`);
    const sheet = document.getElementById(id);
    if (overlay && sheet) {
      overlay.classList.add('open');
      sheet.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  },

  closeSheet(id) {
    const overlay = document.getElementById(`${id}-overlay`);
    const sheet = document.getElementById(id);
    if (overlay && sheet) {
      overlay.classList.remove('open');
      sheet.classList.remove('open');
      document.body.style.overflow = '';
    }
  },

  listItem(leftHtml, rightHtml, onClick = '') {
    return `
      <div class="list-item" ${onClick ? `onclick="${onClick}" style="cursor:pointer;"` : ''}>
        <div>${leftHtml}</div>
        <div style="text-align:right;">${rightHtml}</div>
      </div>
    `;
  },

  emptyState(icon, messageKey) {
    return `
      <div class="empty-state">
        <div style="font-size:3rem; margin-bottom:12px; opacity:0.8;">${icon}</div>
        <p style="color:var(--text-secondary); font-size:var(--text-base); max-width:320px; margin:0 auto;">
          ${t(messageKey)}
        </p>
      </div>
    `;
  },

  searchBar(placeholderKey, inputId = 'searchInput', onInputFn = '') {
    return `
      <div style="position:relative; margin-bottom:16px;">
        <input 
          type="text" 
          id="${inputId}" 
          class="input-field search-bar" 
          placeholder="${t(placeholderKey)}" 
          ${onInputFn ? `oninput="${onInputFn}"` : ''}
          style="padding-left:44px;"
        />
        <span style="position:absolute; left:16px; top:50%; transform:translateY(-50%); color:var(--text-tertiary); pointer-events:none; display:flex; align-items:center;">
          ${UI.icon('search', 16)}
        </span>
      </div>
    `;
  },

  inputGroup(labelKey, inputId, { type = 'text', placeholder = '', value = '', required = false, step = null, min = null } = {}) {
    return `
      <div class="input-group">
        <label for="${inputId}">${t(labelKey)}${required ? ' *' : ''}</label>
        <input 
          type="${type}" 
          id="${inputId}" 
          class="input-field" 
          placeholder="${placeholder}" 
          value="${value}"
          ${required ? 'required' : ''}
          ${step ? `step="${step}"` : ''}
          ${min !== null ? `min="${min}"` : ''}
        />
      </div>
    `;
  },

  selectGroup(labelKey, selectId, options = [], selectedValue = '', required = false) {
    const opts = options.map(opt => {
      const val = typeof opt === 'object' ? opt.value : opt;
      const label = typeof opt === 'object' ? opt.label : opt;
      const isSelected = val === selectedValue ? 'selected' : '';
      return `<option value="${val}" ${isSelected} style="background:var(--bg-elevated); color:var(--text-primary);">${label}</option>`;
    }).join('');

    return `
      <div class="input-group">
        <label for="${selectId}">${t(labelKey)}${required ? ' *' : ''}</label>
        <select id="${selectId}" class="input-field" ${required ? 'required' : ''}>
          ${opts}
        </select>
      </div>
    `;
  },

  badge(text, variant = 'info') {
    return `<span class="badge badge-${variant}">${text}</span>`;
  },

  currency(amount) {
    const num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  },

  formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString(getCurrentLang() === 'kn' ? 'kn-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  },

  formatTime(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  },

  skeletonCard(count = 3) {
    let out = '';
    for (let i = 0; i < count; i++) {
      out += `
        <div class="card" style="margin-bottom:12px; display:flex; gap:16px; align-items:center;">
          <div class="skeleton" style="width:48px; height:48px; border-radius:12px;"></div>
          <div style="flex:1;">
            <div class="skeleton" style="width:60%; height:16px; margin-bottom:8px;"></div>
            <div class="skeleton" style="width:40%; height:12px;"></div>
          </div>
          <div class="skeleton" style="width:60px; height:24px;"></div>
        </div>
      `;
    }
    return out;
  },

  toggleLanguageModal() {
    const cur = getCurrentLang();
    const newLang = cur === 'en' ? 'kn' : 'en';
    setLanguage(newLang);
    if (window.Toast) {
      Toast.show(newLang === 'kn' ? 'ಕನ್ನಡ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಲಾಗಿದೆ' : 'Language changed to English');
    }
  }
};

window.UI = UI;

