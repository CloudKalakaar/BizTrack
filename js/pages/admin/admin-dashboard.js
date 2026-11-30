/**
 * Master Admin Console - Overview
 * Exclusively accessible via Admin License Key
 */

Router.register('/admin', async (container) => {
  const users = (typeof LICENSED_USERS !== 'undefined') ? LICENSED_USERS : [];
  const shops = users.filter(u => u.role === 'shop');
  const totalKeys = users.length;
  const activeStores = shops.length;

  container.innerHTML = `
    <div style="padding-bottom:80px;">
      ${UI.pageHeader('admin_title')}

      <!-- Hero Banner -->
      <div class="card" style="margin-bottom:24px; padding:24px 20px; background:linear-gradient(135deg, #1A1A1A, #121212); border-color:var(--border-color); position:relative; overflow:hidden;">
        <div style="position:absolute; top:0; left:0; right:0; height:3px; background:var(--gradient-primary);"></div>
        
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px;">
          <div>
            <span class="badge badge-info" style="margin-bottom:6px;">MASTER CONTROLLER</span>
            <h2 style="font-size:var(--text-xl); font-weight:800; margin:0; color:#FFFFFF;">
              ${t('admin_overview')}
            </h2>
          </div>
          <div style="color:var(--accent-primary);">${UI.icon('shield', 36)}</div>
        </div>

        <p style="font-size:var(--text-xs); color:var(--text-secondary); line-height:1.5; margin:0 0 16px;">
          Manage store terminals, license allocations, authorized Gmail mappings, and deployments.
        </p>

        <button class="btn-primary" onclick="Router.navigate('/admin/licenses')" style="height:44px; font-size:var(--text-sm); display:flex; align-items:center; gap:8px;">
          ${UI.icon('key', 16)}
          <span>${t('admin_generate_key')}</span>
        </button>
      </div>

      <!-- Stat Cards -->
      <div class="stat-grid grid-2" style="margin-bottom:24px; gap:12px;">
        ${UI.statCard(UI.icon('key', 22), totalKeys, 'admin_total_keys')}
        ${UI.statCard(UI.icon('store', 22), activeStores, 'admin_active_shops')}
      </div>

      <!-- Registered Shops Summary -->
      <div class="card" style="padding:18px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <h3 style="font-size:var(--text-base); font-weight:700;">${t('admin_shops_title')}</h3>
          <button class="btn-secondary" onclick="Router.navigate('/admin/shops')" style="padding:4px 10px; font-size:var(--text-xs);">
            View All →
          </button>
        </div>

        <div style="display:flex; flex-direction:column; gap:8px;">
          ${shops.length === 0 ? `
            <div style="text-align:center; padding:20px; color:var(--text-tertiary); font-size:var(--text-xs);">
              ${t('admin_no_shops')}
            </div>
          ` : shops.map(s => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; background:var(--bg-elevated); border-radius:var(--radius-md); border:1px solid var(--border-color);">
              <div>
                <div style="font-weight:700; font-size:var(--text-sm);">${s.shopName || 'Store'}</div>
                <div style="font-size:var(--text-xs); color:var(--text-tertiary); margin-top:2px;">
                  Gmail: <span style="font-family:var(--font-mono); color:var(--accent-info);">${s.gmail}</span>
                </div>
              </div>
              <div style="text-align:right;">
                <span class="badge badge-success" style="text-transform:uppercase; font-size:0.65rem;">
                  ${s.shopType || 'GENERAL'}
                </span>
                <div style="font-size:0.7rem; color:var(--text-tertiary); margin-top:4px;">
                  ${s.addedOn || ''}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

    </div>
  `;
});
