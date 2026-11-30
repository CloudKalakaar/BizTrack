/**
 * Point of Sale (POS) / New Sale Billing
 * Fast item search, cart management, discount/tax calculations, and optional invoice creation
 */

let saleState = {
  cart: [],
  discountType: 'flat', // 'flat' | 'percent'
  discountValue: 0,
  taxRate: 0,
  paymentMethod: 'cash',
  generateInvoice: false,
  allInventory: []
};

Router.register('/new-sale', async (container) => {
  saleState.allInventory = await DB.getAll('inventory');
  saleState.cart = [];
  saleState.discountValue = 0;
  saleState.taxRate = 0;
  saleState.paymentMethod = 'cash';
  saleState.generateInvoice = false;

  container.innerHTML = `
    <div style="padding-bottom:100px;">
      ${UI.pageHeader('sale_title', { back: true })}

      <!-- Item Search & Quick Add -->
      <div style="position:relative; margin-bottom:16px;">
        <input 
          type="text" 
          id="saleItemSearch" 
          class="input-field search-bar" 
          placeholder="${t('sale_search_item')}" 
          style="padding-left:44px;"
          oninput="onSaleSearch(this.value)"
        />
        <span style="position:absolute; left:16px; top:50%; transform:translateY(-50%); color:var(--text-tertiary); pointer-events:none; display:flex; align-items:center;">
          ${UI.icon('search', 16)}
        </span>
        <div id="saleSearchResults" style="display:none; position:absolute; top:100%; left:0; right:0; background:var(--bg-elevated); border:1px solid var(--border-color); border-radius:var(--radius-lg); max-height:220px; overflow-y:auto; z-index:80; box-shadow:0 8px 32px rgba(0,0,0,0.5); margin-top:4px;">
          <!-- dynamic results -->
        </div>
      </div>

      <!-- Cart Container -->
      <div class="card" style="margin-bottom:20px; padding:18px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <h2 style="font-size:var(--text-base); font-weight:700;">${t('sale_cart')}</h2>
          <span id="cartCountBadge" class="badge badge-info">0 items</span>
        </div>

        <div id="cartItemsList" style="margin-bottom:16px;">
          ${renderCartItems()}
        </div>

        <!-- Calculations -->
        <div style="border-top:1px solid var(--border-color); padding-top:14px; display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; justify-content:space-between; font-size:var(--text-sm); color:var(--text-secondary);">
            <span>${t('sale_subtotal')}</span>
            <span id="calcSubtotal" style="font-family:var(--font-mono); font-weight:600;">₹0.00</span>
          </div>

          <!-- Discount Row -->
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-size:var(--text-sm); color:var(--text-secondary);">${t('sale_discount')}</span>
              <select id="discountTypeSelect" class="input-field" style="padding:4px 8px; font-size:var(--text-xs);" onchange="onDiscountChange()">
                <option value="flat">₹ Flat</option>
                <option value="percent">% Off</option>
              </select>
            </div>
            <input 
              type="number" 
              id="discountValInput" 
              class="input-field" 
              value="0" 
              min="0" 
              step="any"
              style="width:90px; text-align:right; padding:6px 10px; font-family:var(--font-mono); font-size:var(--text-sm);" 
              oninput="onDiscountChange()"
            />
          </div>

          <!-- Tax / GST Row -->
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:var(--text-sm); color:var(--text-secondary);">${t('sale_tax')}</span>
            <select id="taxRateSelect" class="input-field" style="width:130px; padding:6px 8px; font-size:var(--text-xs);" onchange="onTaxChange()">
              <option value="0">${t('sale_tax_none')}</option>
              <option value="5">${t('sale_tax_5')}</option>
              <option value="12">${t('sale_tax_12')}</option>
              <option value="18">${t('sale_tax_18')}</option>
              <option value="28">${t('sale_tax_28')}</option>
            </select>
          </div>

          <!-- Grand Total Row -->
          <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-color); padding-top:12px; margin-top:4px;">
            <span style="font-size:var(--text-lg); font-weight:700;">${t('sale_total')}</span>
            <span id="calcTotal" style="font-size:var(--text-2xl); font-weight:800; font-family:var(--font-mono); color:var(--accent-primary);">
              ₹0.00
            </span>
          </div>
        </div>
      </div>

      <!-- Customer & Payment Details -->
      <div class="card" style="margin-bottom:24px; padding:18px;">
        <div class="grid-2" style="margin-bottom:16px;">
          <div class="input-group">
            <label>${t('sale_customer_name')}</label>
            <input type="text" id="customerName" class="input-field" placeholder="e.g. Ramesh Kumar" />
          </div>
          <div class="input-group">
            <label>${t('sale_customer_phone')}</label>
            <input type="tel" id="customerPhone" class="input-field" placeholder="e.g. 9876543210" />
          </div>
        </div>

        <!-- Payment Method Selector -->
        <div style="margin-bottom:20px;">
          <label style="font-size:var(--text-sm); color:var(--text-secondary); display:block; margin-bottom:8px;">
            ${t('sale_payment_method')}
          </label>
          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px;">
            <button type="button" class="btn-secondary payment-btn active" data-method="cash" onclick="setPaymentMethod('cash', this)" style="padding:10px 4px; font-size:var(--text-xs); text-align:center; display:flex; flex-direction:column; align-items:center; gap:4px;">
              ${UI.icon('cash', 18)}
              <span>${t('sale_cash')}</span>
            </button>
            <button type="button" class="btn-secondary payment-btn" data-method="upi" onclick="setPaymentMethod('upi', this)" style="padding:10px 4px; font-size:var(--text-xs); text-align:center; display:flex; flex-direction:column; align-items:center; gap:4px;">
              ${UI.icon('qr', 18)}
              <span>${t('sale_upi')}</span>
            </button>
            <button type="button" class="btn-secondary payment-btn" data-method="card" onclick="setPaymentMethod('card', this)" style="padding:10px 4px; font-size:var(--text-xs); text-align:center; display:flex; flex-direction:column; align-items:center; gap:4px;">
              ${UI.icon('card', 18)}
              <span>${t('sale_card')}</span>
            </button>
            <button type="button" class="btn-secondary payment-btn" data-method="mixed" onclick="setPaymentMethod('mixed', this)" style="padding:10px 4px; font-size:var(--text-xs); text-align:center; display:flex; flex-direction:column; align-items:center; gap:4px;">
              ${UI.icon('split', 18)}
              <span>${t('sale_mixed')}</span>
            </button>
          </div>
        </div>

        <!-- Generate Invoice Checkbox -->
        <label style="display:flex; align-items:center; gap:12px; cursor:pointer; background:var(--bg-elevated); padding:12px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
          <input type="checkbox" id="generateInvoiceCheck" style="width:20px; height:20px; accent-color:var(--accent-primary);" onchange="saleState.generateInvoice = this.checked;" />
          <div>
            <div style="font-weight:600; font-size:var(--text-sm);">${t('sale_generate_invoice')}</div>
            <div style="font-size:var(--text-xs); color:var(--text-tertiary);">Creates a printable, downloadable PDF invoice</div>
          </div>
        </label>
      </div>

      <!-- Complete Transaction Button -->
      <button 
        type="button" 
        id="completeSaleBtn" 
        class="btn-primary" 
        style="width:100%; height:56px; font-size:var(--text-lg); font-weight:800; display:flex; align-items:center; justify-content:center; gap:10px;"
        onclick="completeSaleTransaction()"
      >
        <span>${t('sale_complete')}</span>
        ${UI.icon('check', 20, 2.5)}
      </button>

    </div>
  `;

  updateCalculations();
});

function onSaleSearch(query) {
  const q = query.toLowerCase().trim();
  const resBox = document.getElementById('saleSearchResults');
  if (!q) {
    resBox.style.display = 'none';
    return;
  }

  const matches = saleState.allInventory.filter(item => 
    item.name.toLowerCase().includes(q) || 
    (item.sku && item.sku.toLowerCase().includes(q))
  ).slice(0, 6);

  if (matches.length === 0) {
    resBox.innerHTML = `<div style="padding:12px; color:var(--text-tertiary); text-align:center;">${t('no_results')}</div>`;
    resBox.style.display = 'block';
    return;
  }

  resBox.innerHTML = matches.map(item => `
    <div 
      onclick="addItemToCart('${item.id}')"
      style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px; border-bottom:1px solid var(--border-color); cursor:pointer; hover:background:var(--bg-hover);"
    >
      <div>
        <div style="font-weight:600; font-size:var(--text-sm);">${item.name}</div>
        <div style="font-size:var(--text-xs); color:var(--text-tertiary);">
          ${item.category} • Stock: ${item.quantity} ${item.unit || 'pcs'}
        </div>
      </div>
      <div style="font-weight:700; font-family:var(--font-mono); color:var(--accent-primary);">
        ${UI.currency(item.sellPrice)}
      </div>
    </div>
  `).join('');

  resBox.style.display = 'block';
}

function addItemToCart(itemId) {
  const item = saleState.allInventory.find(i => i.id === itemId);
  if (!item) return;

  const existing = saleState.cart.find(c => c.itemId === itemId);
  if (existing) {
    existing.qty += 1;
  } else {
    saleState.cart.push({
      itemId: item.id,
      name: item.name,
      price: Number(item.sellPrice) || 0,
      qty: 1,
      unit: item.unit || 'pcs'
    });
  }

  document.getElementById('saleItemSearch').value = '';
  document.getElementById('saleSearchResults').style.display = 'none';
  renderCartView();
}

function updateCartQty(itemId, delta) {
  const cartItem = saleState.cart.find(c => c.itemId === itemId);
  if (!cartItem) return;

  cartItem.qty += delta;
  if (cartItem.qty <= 0) {
    saleState.cart = saleState.cart.filter(c => c.itemId !== itemId);
  }
  renderCartView();
}

function renderCartItems() {
  if (saleState.cart.length === 0) {
    return `<div style="text-align:center; padding:24px 0; color:var(--text-tertiary); font-size:var(--text-sm);">${t('sale_empty_cart')}</div>`;
  }

  return saleState.cart.map(item => `
    <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border-color);">
      <div style="flex:1;">
        <div style="font-weight:600; font-size:var(--text-sm);">${item.name}</div>
        <div style="font-size:var(--text-xs); color:var(--text-tertiary);">
          ${UI.currency(item.price)} / ${item.unit}
        </div>
      </div>

      <div style="display:flex; align-items:center; gap:8px;">
        <button class="btn-secondary" style="width:28px; height:28px; padding:0; display:flex; align-items:center; justify-content:center;" onclick="updateCartQty('${item.itemId}', -1)">-</button>
        <span style="font-family:var(--font-mono); font-weight:700; min-width:24px; text-align:center;">${item.qty}</span>
        <button class="btn-secondary" style="width:28px; height:28px; padding:0; display:flex; align-items:center; justify-content:center;" onclick="updateCartQty('${item.itemId}', 1)">+</button>
      </div>

      <div style="width:80px; text-align:right; font-family:var(--font-mono); font-weight:700;">
        ${UI.currency(item.price * item.qty)}
      </div>
    </div>
  `).join('');
}

function renderCartView() {
  const cartEl = document.getElementById('cartItemsList');
  if (cartEl) cartEl.innerHTML = renderCartItems();
  const countBadge = document.getElementById('cartCountBadge');
  if (countBadge) countBadge.textContent = `${saleState.cart.reduce((a, b) => a + b.qty, 0)} items`;
  updateCalculations();
}

function onDiscountChange() {
  saleState.discountType = document.getElementById('discountTypeSelect').value;
  saleState.discountValue = parseFloat(document.getElementById('discountValInput').value) || 0;
  updateCalculations();
}

function onTaxChange() {
  saleState.taxRate = parseFloat(document.getElementById('taxRateSelect').value) || 0;
  updateCalculations();
}

function setPaymentMethod(method, btn) {
  saleState.paymentMethod = method;
  document.querySelectorAll('.payment-btn').forEach(b => {
    b.style.background = 'transparent';
    b.style.borderColor = 'var(--border-color)';
    b.style.color = 'var(--text-primary)';
  });
  btn.style.background = 'var(--accent-primary)';
  btn.style.borderColor = 'var(--accent-primary)';
  btn.style.color = '#0A0A0A';
}

function updateCalculations() {
  const subtotal = saleState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  
  let discountAmt = 0;
  if (saleState.discountType === 'percent') {
    discountAmt = (subtotal * saleState.discountValue) / 100;
  } else {
    discountAmt = saleState.discountValue;
  }
  discountAmt = Math.min(subtotal, Math.max(0, discountAmt));

  const afterDiscount = subtotal - discountAmt;
  const taxAmt = (afterDiscount * saleState.taxRate) / 100;
  const total = Math.max(0, afterDiscount + taxAmt);

  const subEl = document.getElementById('calcSubtotal');
  const totEl = document.getElementById('calcTotal');
  if (subEl) subEl.textContent = UI.currency(subtotal);
  if (totEl) totEl.textContent = UI.currency(total);

  return { subtotal, discountAmt, taxAmt, total };
}

async function completeSaleTransaction() {
  if (saleState.cart.length === 0) {
    Toast.show(t('sale_empty_cart'));
    return;
  }

  const btn = document.getElementById('completeSaleBtn');
  btn.disabled = true;

  try {
    const calc = updateCalculations();
    const customerName = document.getElementById('customerName')?.value.trim() || '';
    const customerPhone = document.getElementById('customerPhone')?.value.trim() || '';
    const saleId = DB.generateId();
    const createdAt = new Date().toISOString();

    const saleRecord = {
      id: saleId,
      items: saleState.cart,
      subtotal: calc.subtotal,
      discount: calc.discountAmt,
      taxRate: saleState.taxRate,
      taxAmount: calc.taxAmt,
      total: calc.total,
      paymentMethod: saleState.paymentMethod,
      customerName: customerName || null,
      customerPhone: customerPhone || null,
      hasInvoice: saleState.generateInvoice,
      createdAt
    };

    // 1. Deduct stock from inventory
    for (const c of saleState.cart) {
      const dbItem = await DB.get('inventory', c.itemId);
      if (dbItem) {
        dbItem.quantity = Math.max(0, (Number(dbItem.quantity) || 0) - c.qty);
        await DB.put('inventory', dbItem);
      }
    }

    // 2. If Invoice is requested -> create Invoice record
    if (saleState.generateInvoice) {
      const settings = await DB.getShopSettings();
      const invNum = `${settings.invoicePrefix || 'INV'}-${new Date().getFullYear()}-${settings.nextInvoiceNum || 1001}`;
      
      const invoiceRecord = {
        id: DB.generateId(),
        invoiceNumber: invNum,
        saleId: saleId,
        customerName: customerName || 'Valued Customer',
        customerPhone: customerPhone || '',
        items: saleState.cart,
        subtotal: calc.subtotal,
        discount: calc.discountAmt,
        taxRate: saleState.taxRate,
        taxAmount: calc.taxAmt,
        total: calc.total,
        status: 'paid',
        paidAmount: calc.total,
        paymentMethod: saleState.paymentMethod,
        createdAt
      };

      await DB.put('invoices', invoiceRecord);
      saleRecord.invoiceId = invoiceRecord.id;

      // Increment next invoice number
      settings.nextInvoiceNum = (settings.nextInvoiceNum || 1001) + 1;
      await DB.saveShopSettings(settings);
    }

    // 3. Save the sale
    await DB.put('sales', saleRecord);

    Toast.show(t('sale_completed'));
    
    if (saleState.generateInvoice) {
      Router.navigate('/invoices');
    } else {
      Router.navigate('/dashboard');
    }

  } catch (err) {
    console.error('Transaction completion failed:', err);
    Toast.show(t('error') + ': ' + err.message);
    btn.disabled = false;
  }
}
