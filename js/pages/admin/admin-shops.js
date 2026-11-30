/**
 * Admin Shops Directory
 * Detailed view of all registered store terminals
 */

Router.register('/admin/shops', async (container) => {
  const users = (typeof LICENSED_USERS !== 'undefined') ? LICENSED_USERS : [];
  const shops = users.filter(u => u.role === 'shop');

  container.innerHTML = `
    <div style="padding-bottom:80px;">
      ${UI.pageHeader('admin_shops_title', { back: true })}

      <!-- Search Bar -->
      <div style="position:relative; margin-bottom:16px;">
        <input 
          type="text" 
          id="shopSearchInput" 
          class="input-field search-bar" 
          placeholder="Filter shops by name or email..." 
          style="padding-left:44px;"
          oninput="filterShops(this.value)"
        />
        <span style="position:absolute; left:16px; top:50%; transform:translateY(-50%); color:var(--text-tertiary); pointer-events:none; display:flex; align-items:center;">
          ${UI.icon('search', 16)}
        </span>
      </div>

      <!-- Shops Cards Container -->
      <div id="shopsListContainer" style="display:flex; flex-direction:column; gap:12px;">
        ${renderShopsList(shops)}
      </div>

    </div>
  `;
});

function renderShopsList(shops) {
  if (shops.length === 0) {
    return UI.emptyState(UI.icon('store', 44), 'admin_no_shops');
  }

  return shops.map(s => `
    <div class="card" style="padding:16px;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
        <div style="display:flex; align-items:center; gap:12px;">
          <div style="width:40px; height:40px; border-radius:10px; background:var(--bg-elevated); border:1px solid var(--border-color); display:flex; align-items:center; justify-content:center; color:var(--text-secondary);">
            ${UI.icon('store', 20)}
          </div>
          <div>
            <div style="font-weight:700; font-size:var(--text-base);">${s.shopName || 'Store'}</div>
            <div style="font-size:var(--text-xs); color:var(--text-tertiary); margin-top:2px;">
              Preset: <span style="color:var(--text-secondary); text-transform:uppercase;">${s.shopType || 'GENERAL'}</span>
            </div>
          </div>
        </div>
        <span class="badge badge-success">ACTIVE</span>
      </div>

      <div style="background:var(--bg-elevated); padding:10px 12px; border-radius:var(--radius-md); font-size:var(--text-xs); margin-bottom:10px; border:1px solid var(--border-color);">
        <div style="color:var(--text-tertiary); margin-bottom:2px;">Authorized Google Drive Account:</div>
        <div style="font-family:var(--font-mono); font-weight:600; color:var(--accent-info);">${s.gmail}</div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; font-size:var(--text-xs); color:var(--text-tertiary);">
        <span>Plan: <strong style="color:var(--text-primary); text-transform:uppercase;">${s.plan || 'PRO'}</strong></span>
        <span>Registered: ${s.addedOn || '2026-11-30'}</span>
      </div>
    </div>
  `).join('');
}

function filterShops(query) {
  const q = query.toLowerCase().trim();
  const users = (typeof LICENSED_USERS !== 'undefined') ? LICENSED_USERS : [];
  const shops = users.filter(u => u.role === 'shop');

  const filtered = shops.filter(s => 
    (s.shopName && s.shopName.toLowerCase().includes(q)) ||
    (s.gmail && s.gmail.toLowerCase().includes(q))
  );

  const container = document.getElementById('shopsListContainer');
  if (container) container.innerHTML = renderShopsList(filtered);
}
