/**
 * Inventory Management
 * Search, filter, add, edit, delete, and stock adjustment
 */

let invState = {
  items: [],
  selectedCategory: 'ALL',
  searchQuery: '',
  editingItem: null,
  activeVariants: []
};

Router.register('/inventory', async (container) => {
  const settings = await DB.getShopSettings();
  invState.items = await DB.getAll('inventory');

  container.innerHTML = `
    <div>
      ${UI.pageHeader('inv_title', {
        rightIcon: UI.icon('plus', 18),
        rightAction: 'openItemModal()'
      })}

      <!-- Search Bar -->
      ${UI.searchBar('inv_search', 'invSearchInput', 'onInventorySearch(this.value)')}

      <!-- Category Filter Pills -->
      <div id="categoryFilterBar" style="display:flex; gap:8px; overflow-x:auto; padding-bottom:12px; margin-bottom:16px; scrollbar-width:none;">
        <button 
          class="badge ${invState.selectedCategory === 'ALL' ? 'badge-info' : ''}" 
          onclick="filterByCategory('ALL')"
          style="cursor:pointer; padding:8px 14px; font-size:var(--text-xs); border:1px solid var(--border-color); background:${invState.selectedCategory === 'ALL' ? 'var(--accent-info)' : 'var(--bg-elevated)'}; color:#fff;"
        >
          ${t('inv_filter_all')}
        </button>
        ${(settings.categories || []).map(cat => `
          <button 
            class="badge ${invState.selectedCategory === cat ? 'badge-info' : ''}" 
            onclick="filterByCategory('${cat}')"
            style="cursor:pointer; padding:8px 14px; font-size:var(--text-xs); border:1px solid var(--border-color); white-space:nowrap; background:${invState.selectedCategory === cat ? 'var(--accent-info)' : 'var(--bg-elevated)'}; color:#fff;"
          >
            ${cat}
          </button>
        `).join('')}
      </div>

      <!-- Inventory Items List Container -->
      <div id="inventoryList">
        ${renderInventoryList()}
      </div>

      <!-- Add/Edit Item Bottom Sheet -->
      ${UI.bottomSheet('itemModal', t('inv_add_item'), `
        <form id="itemForm" onsubmit="saveInventoryItem(event)">
          <div class="input-group" style="margin-bottom:14px;">
            <label>${t('inv_item_name')} *</label>
            <input type="text" id="itemName" class="input-field" required placeholder="e.g. Cotton T-Shirt / Basmati Rice" />
          </div>

          <div class="grid-2" style="margin-bottom:14px;">
            <div class="input-group">
              <label>${t('inv_sku')}</label>
              <input type="text" id="itemSku" class="input-field" placeholder="Auto-generated if empty" />
            </div>
            <div class="input-group">
              <label>${t('inv_category')} *</label>
              <select id="itemCategory" class="input-field" required>
                ${(settings.categories || ['General']).map(c => `<option value="${c}">${c}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="grid-2" style="margin-bottom:14px;">
            <div class="input-group">
              <label>${t('inv_quantity')} *</label>
              <input type="number" id="itemQuantity" class="input-field" required min="0" step="any" placeholder="0" />
            </div>
            <div class="input-group">
              <label>${t('inv_unit')} *</label>
              <select id="itemUnit" class="input-field" required>
                ${(settings.units || ['Pieces (pcs)']).map(u => `<option value="${u}">${u}</option>`).join('')}
              </select>
            </div>
          </div>

          <!-- Sizes & Variants (Grain-Level Stock Maintenance) -->
          <div style="background:var(--bg-elevated); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:16px; margin-bottom:16px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div>
                <div style="font-weight:700; font-size:var(--text-sm);">${t('inv_sizes_variants')}</div>
                <div style="font-size:var(--text-xs); color:var(--text-tertiary); margin-top:2px;">
                  Track separate stock for each size (S, M, L, XL, 32, 8, etc.)
                </div>
              </div>
              <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
                <input type="checkbox" id="enableVariantsCheck" style="width:20px; height:20px; accent-color:var(--accent-primary);" onchange="toggleVariantsSection(this.checked)" />
                <span style="font-size:var(--text-xs); font-weight:600; color:var(--text-secondary);">Enable</span>
              </label>
            </div>

            <div id="variantsSection" style="display:none; margin-top:14px; border-top:1px solid var(--border-color); padding-top:14px;">
              <!-- Quick Presets -->
              <div style="margin-bottom:12px;">
                <div style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:6px; font-weight:600;">
                  Quick Presets:
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn-secondary" style="padding:4px 8px; font-size:0.75rem;" onclick="applyVariantPreset('alpha')">Clothing (S, M, L, XL, XXL)</button>
                  <button type="button" class="btn-secondary" style="padding:4px 8px; font-size:0.75rem;" onclick="applyVariantPreset('waist')">Waist (28, 30, 32, 34, 36, 38)</button>
                  <button type="button" class="btn-secondary" style="padding:4px 8px; font-size:0.75rem;" onclick="applyVariantPreset('footwear')">Footwear (6, 7, 8, 9, 10, 11)</button>
                  <button type="button" class="btn-secondary" style="padding:4px 8px; font-size:0.75rem;" onclick="applyVariantPreset('food')">Packs (250g, 500g, 1kg, 5kg)</button>
                </div>
              </div>

              <!-- Active Variants Table / List -->
              <div id="variantsListContainer" style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
                <!-- dynamic variant rows -->
              </div>

              <!-- Add Custom Variant Input -->
              <div style="display:flex; gap:8px; align-items:center; background:var(--bg-card); padding:8px 10px; border-radius:var(--radius-md); border:1px dashed var(--border-color);">
                <input type="text" id="newVariantName" class="input-field" placeholder="Size / Variant (e.g. 42 or XL)" style="flex:1; height:36px; font-size:var(--text-xs);" onkeydown="if(event.key==='Enter'){event.preventDefault();addCustomVariant();}" />
                <input type="number" id="newVariantQty" class="input-field" placeholder="Qty" min="0" style="width:70px; height:36px; font-size:var(--text-xs);" onkeydown="if(event.key==='Enter'){event.preventDefault();addCustomVariant();}" />
                <button type="button" class="btn-primary" style="padding:0 14px; height:36px; font-size:var(--text-xs); font-weight:700;" onclick="addCustomVariant()">
                  + Add
                </button>
              </div>

            </div>
          </div>

          <div class="grid-2" style="margin-bottom:14px;">
            <div class="input-group">
              <label>${t('inv_cost_price')} (₹)</label>
              <input type="number" id="itemCostPrice" class="input-field" min="0" step="any" placeholder="0.00" />
            </div>
            <div class="input-group">
              <label>${t('inv_sell_price')} (₹) *</label>
              <input type="number" id="itemSellPrice" class="input-field" required min="0" step="any" placeholder="0.00" />
            </div>
          </div>

          <div class="grid-2" style="margin-bottom:14px;">
            <div class="input-group">
              <label>${t('inv_low_stock_at')}</label>
              <input type="number" id="itemLowStockThreshold" class="input-field" min="0" value="5" />
            </div>
            <div class="input-group">
              <label>${t('inv_extra_mrp')}</label>
              <input type="number" id="itemMrp" class="input-field" min="0" step="any" placeholder="Optional" />
            </div>
          </div>

          <!-- Dynamic Extras for specific shop types -->
          <div id="extrasFieldsContainer" style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:16px;">
            ${renderAdaptiveFields(settings.shopType)}
          </div>

          <div style="display:flex; gap:12px; margin-top:20px;">
            <button type="button" id="deleteItemBtn" class="btn-danger" style="display:none; padding:12px 18px;" onclick="confirmDeleteItem()">
              <span style="display:inline-flex; align-items:center; gap:6px;">${UI.icon('trash', 16)} <span>${t('delete')}</span></span>
            </button>
            <button type="submit" class="btn-primary" style="flex:1; height:48px;">
              ${t('save')}
            </button>
          </div>
        </form>
      `)}

    </div>
  `;
});

function renderAdaptiveFields(shopType) {
  let fields = '';
  if (shopType === 'clothing' || shopType === 'footwear') {
    fields += `
      <div class="input-group">
        <label>${t('inv_extra_size')}</label>
        <input type="text" id="itemSize" class="input-field" placeholder="M, L, XL, 8, 42" />
      </div>
      <div class="input-group">
        <label>${t('inv_extra_color')}</label>
        <input type="text" id="itemColor" class="input-field" placeholder="Blue, Black, Red" />
      </div>
    `;
  } else if (shopType === 'food' || shopType === 'medical') {
    fields += `
      <div class="input-group">
        <label>${t('inv_extra_expiry')}</label>
        <input type="date" id="itemExpiry" class="input-field" />
      </div>
      <div class="input-group">
        <label>${t('inv_extra_batch')}</label>
        <input type="text" id="itemBatch" class="input-field" placeholder="BATCH-01" />
      </div>
    `;
  } else if (shopType === 'electronics') {
    fields += `
      <div class="input-group">
        <label>${t('inv_extra_warranty')}</label>
        <input type="number" id="itemWarranty" class="input-field" placeholder="12" />
      </div>
      <div class="input-group">
        <label>${t('inv_extra_batch')}</label>
        <input type="text" id="itemBatch" class="input-field" placeholder="Serial / Batch" />
      </div>
    `;
  }
  return fields;
}

function renderInventoryList() {
  const query = invState.searchQuery.toLowerCase().trim();
  const cat = invState.selectedCategory;

  const filtered = invState.items.filter(item => {
    const matchesCat = cat === 'ALL' || item.category === cat;
    const matchesQuery = !query || 
      item.name.toLowerCase().includes(query) || 
      (item.sku && item.sku.toLowerCase().includes(query)) ||
      (item.category && item.category.toLowerCase().includes(query));
    return matchesCat && matchesQuery;
  });

  if (filtered.length === 0) {
    return UI.emptyState(UI.icon('package', 44), 'inv_no_items');
  }

  return filtered.map(item => {
    const qty = Number(item.quantity) || 0;
    const threshold = Number(item.lowStockThreshold) || 5;
    const isLow = qty <= threshold;
    const isOut = qty <= 0;

    return `
      <div class="card" style="margin-bottom:12px; padding:16px; cursor:pointer;" onclick="openItemModal('${item.id}')">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
          <div>
            <div style="font-weight:700; font-size:var(--text-base); color:var(--text-primary); line-height:1.3;">
              ${item.name}
            </div>
            <div style="font-size:var(--text-xs); color:var(--text-tertiary); margin-top:2px;">
              ${item.sku ? `<span style="font-family:var(--font-mono);">${item.sku}</span> • ` : ''}
              ${item.category}
              ${item.extras?.size ? ` • Size: ${item.extras.size}` : ''}
              ${item.extras?.color ? ` • ${item.extras.color}` : ''}
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:700; font-family:var(--font-mono); font-size:var(--text-base); color:var(--accent-primary);">
              ${UI.currency(item.sellPrice)}
            </div>
            ${item.costPrice ? `<div style="font-size:var(--text-xs); color:var(--text-tertiary);">Cost: ${UI.currency(item.costPrice)}</div>` : ''}
          </div>
        </div>

        ${(Array.isArray(item.variants) && item.variants.length > 0) ? `
          <!-- Grain-level size/variant breakdown -->
          <div style="margin-top:10px; padding-top:8px; border-top:1px dashed var(--border-color);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span style="font-size:0.68rem; color:var(--text-tertiary); font-weight:700; text-transform:uppercase; letter-spacing:0.5px;">
                ${t('inv_grain_stock')}:
              </span>
              <span style="font-size:0.65rem; color:var(--text-tertiary);">
                ${item.variants.length} sizes configured
              </span>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
              ${item.variants.map(v => {
                const vQty = Number(v.quantity) || 0;
                const isVOut = vQty <= 0;
                const isVLow = vQty > 0 && vQty <= 2;
                return `
                  <span class="badge ${isVOut ? 'badge-danger' : (isVLow ? 'badge-warning' : 'badge-info')}" style="font-size:0.72rem; font-family:var(--font-mono); padding:3px 8px; display:inline-flex; align-items:center; gap:4px;">
                    <span style="color:var(--text-secondary);">${v.name}:</span>
                    <strong style="color:#fff;">${vQty}</strong>
                    ${isVOut ? '<span style="font-size:0.55rem; color:#ff6b6b; font-weight:800; background:rgba(255,107,107,0.2); padding:1px 4px; border-radius:3px;">OUT</span>' : ''}
                  </span>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:8px; border-top:1px solid var(--border-color); margin-top:8px;">
          <div style="display:flex; align-items:center; gap:8px;">
            ${isOut 
              ? `<span class="badge badge-danger">${t('inv_out_of_stock')}</span>`
              : isLow 
                ? `<span class="badge badge-warning">${t('inv_low_stock_badge')}: ${qty} ${item.unit || 'pcs'}</span>`
                : `<span class="badge badge-success">${qty} ${item.unit || 'pcs'}</span>`
            }
          </div>

          <div style="display:flex; gap:6px;" onclick="event.stopPropagation()">
            <button class="btn-secondary" style="padding:4px 10px; font-size:var(--text-xs);" onclick="quickAdjustStock('${item.id}', -1)">-1</button>
            <button class="btn-secondary" style="padding:4px 10px; font-size:var(--text-xs);" onclick="quickAdjustStock('${item.id}', 1)">+1</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function filterByCategory(cat) {
  invState.selectedCategory = cat;
  Router._resolve();
}

function onInventorySearch(val) {
  invState.searchQuery = val;
  const listEl = document.getElementById('inventoryList');
  if (listEl) listEl.innerHTML = renderInventoryList();
}

async function quickAdjustStock(itemId, delta) {
  const item = invState.items.find(i => i.id === itemId);
  if (!item) return;

  const newQty = Math.max(0, (Number(item.quantity) || 0) + delta);
  item.quantity = newQty;
  await DB.put('inventory', item);
  
  const listEl = document.getElementById('inventoryList');
  if (listEl) listEl.innerHTML = renderInventoryList();
  Toast.show(t('inv_stock_updated'));
}

function openItemModal(itemId = null) {
  const form = document.getElementById('itemForm');
  const deleteBtn = document.getElementById('deleteItemBtn');
  const enableVariantsCheck = document.getElementById('enableVariantsCheck');
  form.reset();

  if (itemId) {
    invState.editingItem = invState.items.find(i => i.id === itemId);
    if (!invState.editingItem) return;

    document.getElementById('itemName').value = invState.editingItem.name;
    document.getElementById('itemSku').value = invState.editingItem.sku || '';
    document.getElementById('itemCategory').value = invState.editingItem.category;
    document.getElementById('itemQuantity').value = invState.editingItem.quantity;
    document.getElementById('itemUnit').value = invState.editingItem.unit || '';
    document.getElementById('itemCostPrice').value = invState.editingItem.costPrice || '';
    document.getElementById('itemSellPrice').value = invState.editingItem.sellPrice;
    document.getElementById('itemLowStockThreshold').value = invState.editingItem.lowStockThreshold || 5;
    document.getElementById('itemMrp').value = invState.editingItem.extras?.mrp || '';

    if (document.getElementById('itemSize')) document.getElementById('itemSize').value = invState.editingItem.extras?.size || '';
    if (document.getElementById('itemColor')) document.getElementById('itemColor').value = invState.editingItem.extras?.color || '';
    if (document.getElementById('itemExpiry')) document.getElementById('itemExpiry').value = invState.editingItem.extras?.expiry || '';
    if (document.getElementById('itemBatch')) document.getElementById('itemBatch').value = invState.editingItem.extras?.batch || '';
    if (document.getElementById('itemWarranty')) document.getElementById('itemWarranty').value = invState.editingItem.extras?.warranty || '';

    // Load active variants if present
    if (Array.isArray(invState.editingItem.variants) && invState.editingItem.variants.length > 0) {
      invState.activeVariants = JSON.parse(JSON.stringify(invState.editingItem.variants));
      if (enableVariantsCheck) enableVariantsCheck.checked = true;
      toggleVariantsSection(true);
    } else {
      invState.activeVariants = [];
      if (enableVariantsCheck) enableVariantsCheck.checked = false;
      toggleVariantsSection(false);
    }
    renderVariantRows();

    deleteBtn.style.display = 'block';
  } else {
    invState.editingItem = null;
    deleteBtn.style.display = 'none';
    invState.activeVariants = [];
    if (enableVariantsCheck) enableVariantsCheck.checked = false;
    toggleVariantsSection(false);
    renderVariantRows();
  }

  UI.openSheet('itemModal');
}

function toggleVariantsSection(enabled) {
  const sec = document.getElementById('variantsSection');
  const qtyInput = document.getElementById('itemQuantity');
  if (sec) sec.style.display = enabled ? 'block' : 'none';
  if (qtyInput) {
    qtyInput.readOnly = enabled;
    qtyInput.style.opacity = enabled ? '0.8' : '1';
    qtyInput.style.background = enabled ? 'var(--bg-elevated)' : 'transparent';
    if (enabled) recalcTotalFromVariants();
  }
}

function renderVariantRows() {
  const container = document.getElementById('variantsListContainer');
  if (!container) return;

  if (invState.activeVariants.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:12px 8px; color:var(--text-tertiary); font-size:var(--text-xs); background:var(--bg-card); border-radius:var(--radius-md);">
        No sizes added yet. Tap a quick preset above or type a size name to add.
      </div>
    `;
    recalcTotalFromVariants();
    return;
  }

  container.innerHTML = `
    <div style="display:grid; grid-template-columns:1fr 80px 32px; gap:8px; padding:0 6px; font-size:0.7rem; color:var(--text-tertiary); font-weight:700; text-transform:uppercase;">
      <span>Size / Variant</span>
      <span>Stock Qty</span>
      <span></span>
    </div>
    ${invState.activeVariants.map((v) => `
      <div style="display:grid; grid-template-columns:1fr 80px 32px; gap:8px; align-items:center; background:var(--bg-card); padding:6px 10px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
        <input 
          type="text" 
          class="input-field" 
          value="${v.name}" 
          style="height:32px; font-size:var(--text-xs); font-weight:700; padding:4px 8px;" 
          placeholder="Size"
          oninput="updateVariantName('${v.id}', this.value)"
        />
        <input 
          type="number" 
          class="input-field" 
          value="${v.quantity}" 
          min="0" 
          style="height:32px; font-size:var(--text-xs); font-family:var(--font-mono); text-align:center; padding:4px;" 
          placeholder="0"
          oninput="updateVariantQty('${v.id}', this.value)"
        />
        <button type="button" class="btn-icon" style="width:32px; height:32px; padding:0; display:flex; align-items:center; justify-content:center; color:var(--text-tertiary);" onclick="removeVariant('${v.id}')">
          ${UI.icon('close', 14)}
        </button>
      </div>
    `).join('')}
  `;

  recalcTotalFromVariants();
}

function applyVariantPreset(type) {
  let names = [];
  if (type === 'alpha') names = ['S', 'M', 'L', 'XL', 'XXL'];
  else if (type === 'waist') names = ['28', '30', '32', '34', '36', '38'];
  else if (type === 'footwear') names = ['6', '7', '8', '9', '10', '11'];
  else if (type === 'food') names = ['250g', '500g', '1kg', '5kg'];

  names.forEach(name => {
    if (!invState.activeVariants.some(v => v.name.toLowerCase() === name.toLowerCase())) {
      invState.activeVariants.push({
        id: DB.generateId(),
        name,
        quantity: 0
      });
    }
  });

  renderVariantRows();
}

function addCustomVariant() {
  const nameInput = document.getElementById('newVariantName');
  const qtyInput = document.getElementById('newVariantQty');
  const name = nameInput?.value.trim();
  const qty = parseFloat(qtyInput?.value) || 0;

  if (!name) {
    Toast.show('Enter a size or variant name (e.g. 42 or XL)');
    return;
  }

  if (invState.activeVariants.some(v => v.name.toLowerCase() === name.toLowerCase())) {
    Toast.show(`Size "${name}" already exists!`);
    return;
  }

  invState.activeVariants.push({
    id: DB.generateId(),
    name,
    quantity: qty
  });

  if (nameInput) nameInput.value = '';
  if (qtyInput) qtyInput.value = '';
  nameInput?.focus();
  renderVariantRows();
}

function updateVariantName(id, val) {
  const v = invState.activeVariants.find(item => item.id === id);
  if (v) v.name = val.trim();
}

function updateVariantQty(id, val) {
  const v = invState.activeVariants.find(item => item.id === id);
  if (v) {
    v.quantity = Math.max(0, parseFloat(val) || 0);
    recalcTotalFromVariants();
  }
}

function removeVariant(id) {
  invState.activeVariants = invState.activeVariants.filter(v => v.id !== id);
  renderVariantRows();
}

function recalcTotalFromVariants() {
  const total = invState.activeVariants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
  const qtyInput = document.getElementById('itemQuantity');
  if (qtyInput && document.getElementById('enableVariantsCheck')?.checked) {
    qtyInput.value = total;
  }
}

async function saveInventoryItem(e) {
  e.preventDefault();
  const name = document.getElementById('itemName').value.trim();
  const sku = document.getElementById('itemSku').value.trim() || ('SKU-' + Date.now().toString().slice(-6));
  const category = document.getElementById('itemCategory').value;
  const unit = document.getElementById('itemUnit').value;
  const costPrice = parseFloat(document.getElementById('itemCostPrice').value) || 0;
  const sellPrice = parseFloat(document.getElementById('itemSellPrice').value) || 0;
  const lowStockThreshold = parseFloat(document.getElementById('itemLowStockThreshold').value) || 5;
  const mrp = parseFloat(document.getElementById('itemMrp').value) || 0;

  const hasVariants = !!(document.getElementById('enableVariantsCheck')?.checked && invState.activeVariants.length > 0);
  const quantity = hasVariants 
    ? invState.activeVariants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0)
    : (parseFloat(document.getElementById('itemQuantity').value) || 0);

  const extras = {
    mrp: mrp || null,
    size: document.getElementById('itemSize')?.value.trim() || null,
    color: document.getElementById('itemColor')?.value.trim() || null,
    expiry: document.getElementById('itemExpiry')?.value || null,
    batch: document.getElementById('itemBatch')?.value.trim() || null,
    warranty: document.getElementById('itemWarranty')?.value || null
  };

  const itemData = {
    id: invState.editingItem ? invState.editingItem.id : DB.generateId(),
    name,
    sku,
    category,
    quantity,
    hasVariants,
    variants: hasVariants ? invState.activeVariants : [],
    unit,
    costPrice,
    sellPrice,
    lowStockThreshold,
    extras,
    createdAt: invState.editingItem ? invState.editingItem.createdAt : new Date().toISOString()
  };

  await DB.put('inventory', itemData);
  UI.closeSheet('itemModal');
  Toast.show(t('success'));
  invState.items = await DB.getAll('inventory');
  const listEl = document.getElementById('inventoryList');
  if (listEl) listEl.innerHTML = renderInventoryList();
}

async function confirmDeleteItem() {
  if (!invState.editingItem) return;
  if (!confirm(t('inv_delete_confirm'))) return;

  await DB.delete('inventory', invState.editingItem.id);
  UI.closeSheet('itemModal');
  Toast.show(t('delete') + ' ' + t('success'));
  invState.items = await DB.getAll('inventory');
  const listEl = document.getElementById('inventoryList');
  if (listEl) listEl.innerHTML = renderInventoryList();
}
