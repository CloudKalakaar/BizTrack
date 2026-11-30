/**
 * Shop Dashboard
 * Real-time stats, stock warnings, recent transactions
 */

Router.register('/dashboard', async (container) => {
  const settings = await DB.getShopSettings();
  const allInventory = await DB.getAll('inventory');
  const allSales = await DB.getAll('sales');

  // Compute today's stats
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  const todaySales = allSales.filter(s => {
    const saleTime = new Date(s.createdAt).getTime();
    return saleTime >= startOfDay;
  });

  const todayRevenue = todaySales.reduce((acc, s) => acc + (Number(s.total) || 0), 0);
  const todayBillsCount = todaySales.length;

  // Inventory stats
  const totalItemsCount = allInventory.length;
  const lowStockItems = allInventory.filter(item => {
    const qty = Number(item.quantity) || 0;
    const threshold = Number(item.lowStockThreshold) || 5;
    return qty <= threshold;
  });

  // Recent sales (sorted descending)
  const sortedSales = [...allSales].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  container.innerHTML = `
    <div style="padding-bottom:24px;">

      <!-- Shop Identity Header -->
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; padding-top:8px;">
        <div style="display:flex; align-items:center; gap:14px;">
          <div style="width:48px; height:48px; border-radius:14px; background:var(--bg-elevated); border:1px solid var(--border-color); overflow:hidden; display:flex; align-items:center; justify-content:center; box-shadow:var(--shadow-card);">
            ${settings.logo 
              ? `<img src="${settings.logo}" style="width:100%; height:100%; object-fit:cover;" alt="Logo" />` 
              : UI.icon('store', 24)
            }
          </div>
          <div>
            <h1 style="font-size:var(--text-lg); font-weight:700; margin:0; line-height:1.2;">
              ${settings.shopName || 'Retail Store'}
            </h1>
            <div style="font-size:var(--text-xs); color:var(--text-secondary); margin-top:2px;">
              ${settings.ownerName ? `${settings.ownerName} • ` : ''}${settings.shopType ? settings.shopType.toUpperCase() : ''}
            </div>
          </div>
        </div>

        <div style="display:flex; gap:8px;">
          <button class="btn-icon" onclick="AppUpdate.syncLatestCode(this)" title="Sync latest code from GitHub Pages">
            ${UI.icon('refresh', 18)}
          </button>
          <button class="btn-icon" onclick="Router.navigate('/new-sale')" title="${t('nav_sell')}" style="background:var(--accent-primary); color:#0A0A0A;">
            ${UI.icon('plus', 18, 2.5)}
          </button>
          <button class="btn-icon" onclick="Router.navigate('/settings')" title="${t('nav_settings')}">
            ${UI.icon('settings', 18)}
          </button>
        </div>
      </div>

      <!-- 4 Stat Cards Grid -->
      <div class="stat-grid grid-2" style="margin-bottom:24px; gap:12px;">
        ${UI.statCard(UI.icon('sales', 22), UI.currency(todayRevenue), 'dash_today_sales', 'today-revenue')}
        ${UI.statCard(UI.icon('receipt', 22), todayBillsCount, 'dash_total_bills', 'today-bills')}
        ${UI.statCard(UI.icon('package', 22), totalItemsCount, 'dash_in_stock', 'total-items')}
        ${UI.statCard(
          UI.icon(lowStockItems.length > 0 ? 'alert' : 'check', 22), 
          lowStockItems.length, 
          'dash_low_stock', 
          lowStockItems.length > 0 ? 'badge-danger' : 'badge-success'
        )}
      </div>

      <!-- Quick Action Buttons -->
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:24px;">
        <button class="btn-primary" onclick="Router.navigate('/new-sale')" style="height:48px; display:flex; align-items:center; justify-content:center; gap:8px;">
          ${UI.icon('sales', 18, 2.5)}
          <span>${t('dash_new_sale_btn')}</span>
        </button>
        <button class="btn-secondary" onclick="Router.navigate('/inventory')" style="height:48px; display:flex; align-items:center; justify-content:center; gap:8px;">
          ${UI.icon('package', 18)}
          <span>${t('dash_add_item_btn')}</span>
        </button>
      </div>

      <!-- Low Stock Alert Section -->
      ${lowStockItems.length > 0 ? `
        <div class="card" style="margin-bottom:24px; border-color:rgba(255,107,107,0.3); background:linear-gradient(180deg, rgba(255,107,107,0.06), var(--bg-card));">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <div style="display:flex; align-items:center; gap:8px; color:var(--accent-danger);">
              ${UI.icon('alert', 18)}
              <h2 style="font-size:var(--text-base); font-weight:700; margin:0;">
                ${t('dash_low_stock')} (${lowStockItems.length})
              </h2>
            </div>
            <button class="btn-secondary" onclick="Router.navigate('/inventory')" style="padding:4px 10px; font-size:var(--text-xs);">
              ${t('edit')}
            </button>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${lowStockItems.slice(0, 3).map(item => `
              <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; background:var(--bg-elevated); border-radius:var(--radius-md);">
                <div>
                  <div style="font-weight:600; font-size:var(--text-sm);">${item.name}</div>
                  <div style="font-size:var(--text-xs); color:var(--text-tertiary);">${item.category}</div>
                </div>
                <div style="text-align:right;">
                  <span class="badge badge-danger">${item.quantity} ${item.unit || 'pcs'} left</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Recent Sales Section -->
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <h2 style="font-size:var(--text-base); font-weight:700;">${t('dash_recent_sales')}</h2>
          ${sortedSales.length > 0 ? `
            <button class="btn-secondary" onclick="Router.navigate('/invoices')" style="padding:4px 10px; font-size:var(--text-xs); display:flex; align-items:center; gap:4px;">
              <span>${t('dash_view_all')}</span>
              ${UI.icon('arrowRight', 12)}
            </button>
          ` : ''}
        </div>

        ${sortedSales.length === 0 ? `
          <div style="text-align:center; padding:32px 16px; color:var(--text-tertiary);">
            <div style="margin-bottom:8px; color:var(--text-tertiary);">${UI.icon('receipt', 40)}</div>
            <p style="font-size:var(--text-sm);">${t('dash_no_sales_today')}</p>
          </div>
        ` : `
          <div style="display:flex; flex-direction:column;">
            ${sortedSales.map(sale => `
              <div class="list-item" style="padding:12px 0;">
                <div>
                  <div style="font-weight:600; font-size:var(--text-sm);">
                    ${sale.customerName || 'Walk-in Customer'}
                  </div>
                  <div style="font-size:var(--text-xs); color:var(--text-tertiary); margin-top:2px;">
                    ${UI.formatTime(sale.createdAt)} • ${sale.items?.length || 0} ${t('qty')}
                    ${sale.hasInvoice ? ' • <span style="color:var(--accent-info);">Invoice</span>' : ''}
                  </div>
                </div>
                <div style="text-align:right;">
                  <div style="font-weight:700; font-family:var(--font-mono); font-size:var(--text-base); color:var(--accent-primary);">
                    ${UI.currency(sale.total)}
                  </div>
                  <span class="badge badge-info" style="font-size:0.65rem; text-transform:uppercase;">
                    ${sale.paymentMethod || 'CASH'}
                  </span>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>

    </div>
  `;
});
