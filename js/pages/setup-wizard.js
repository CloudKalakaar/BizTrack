/**
 * Shop Setup Wizard
 * Guides shop owners through initial configuration & logo upload
 */

const PRESETS_BY_TYPE = {
  clothing: {
    categories: ['Men Fashion', 'Women Wear', 'Kids Apparel', 'Ethnic Wear', 'Western Wear', 'Accessories'],
    units: ['Pieces (pcs)', 'Pairs (pair)', 'Sets (set)'],
    fields: ['size', 'color', 'mrp']
  },
  footwear: {
    categories: ['Men Shoes', 'Women Footwear', 'Kids Shoes', 'Sports & Running', 'Formal Shoes', 'Casual Sandals'],
    units: ['Pairs (pair)', 'Boxes (box)', 'Pieces (pcs)'],
    fields: ['size', 'color', 'mrp']
  },
  food: {
    categories: ['Grains & Pulses', 'Oils & Ghee', 'Dairy & Eggs', 'Snacks & Beverages', 'Spices & Masalas', 'Packaged Goods'],
    units: ['Kilograms (kg)', 'Grams (g)', 'Liters (L)', 'Milliliters (mL)', 'Packets (pkt)', 'Boxes (box)'],
    fields: ['expiry', 'mrp']
  },
  electronics: {
    categories: ['Smartphones', 'Mobile Accessories', 'Audio & Speakers', 'Cables & Chargers', 'Smart Watches', 'Storage Devices'],
    units: ['Pieces (pcs)', 'Boxes (box)', 'Sets (set)'],
    fields: ['warranty', 'batch', 'mrp']
  },
  general: {
    categories: ['Home & Kitchen', 'Personal Care', 'Packaged Food', 'Cleaning & Detergents', 'Stationery', 'Miscellaneous'],
    units: ['Pieces (pcs)', 'Packets (pkt)', 'Kilograms (kg)', 'Liters (L)', 'Boxes (box)'],
    fields: ['mrp', 'expiry']
  },
  hardware: {
    categories: ['Hand Tools', 'Electricals', 'Plumbing & Pipes', 'Paints & Primers', 'Fasteners & Screws', 'Fittings'],
    units: ['Pieces (pcs)', 'Meters (m)', 'Kilograms (kg)', 'Boxes (box)', 'Bundles (bdl)'],
    fields: ['size', 'mrp']
  },
  medical: {
    categories: ['Tablets & Capsules', 'Syrups & Suspensions', 'Ointments & Gels', 'Wellness & Health', 'Medical Devices', 'First Aid'],
    units: ['Strips (strip)', 'Bottles (btl)', 'Tubes (tube)', 'Pieces (pcs)', 'Boxes (box)'],
    fields: ['batch', 'expiry', 'mrp']
  },
  custom: {
    categories: ['General Products'],
    units: ['Pieces (pcs)', 'Packets (pkt)', 'Boxes (box)'],
    fields: ['mrp']
  }
};

let setupState = {
  logoBase64: null,
  shopType: 'general'
};

Router.register('/setup', async (container) => {
  const session = Auth.getSession();
  const currentSettings = await DB.getShopSettings();
  setupState.shopType = session?.shopType || currentSettings.shopType || 'general';
  setupState.logoBase64 = currentSettings.logo || null;

  container.innerHTML = `
    <div style="max-width:680px; margin:0 auto; padding:20px 16px 60px;">
      
      <div style="text-align:center; margin-bottom:28px;">
        <span class="badge badge-info" style="margin-bottom:12px;">Step 1 of 1</span>
        <h1 style="font-size:var(--text-2xl); font-weight:700; margin-bottom:8px;">${t('setup_title')}</h1>
        <p style="color:var(--text-secondary); font-size:var(--text-sm);">${t('setup_welcome')}</p>
      </div>

      <div class="card" style="border-radius:var(--radius-xl); padding:28px 20px;">
        <form id="setupForm" onsubmit="saveSetup(event)">

          <!-- 1. Logo Section -->
          <div style="text-align:center; margin-bottom:24px;">
            <label style="font-size:var(--text-xs); color:var(--text-tertiary); text-transform:uppercase; display:block; margin-bottom:8px;">
              ${t('setup_logo_label')}
            </label>
            
            <div 
              id="logoPreviewBox"
              onclick="document.getElementById('logoFileInput').click()" 
              style="width:96px; height:96px; margin:0 auto; border-radius:24px; background:var(--bg-elevated); border:2px dashed var(--border-color); display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer; overflow:hidden; position:relative; transition:border-color 0.2s;"
            >
              ${setupState.logoBase64 
                ? `<img src="${setupState.logoBase64}" style="width:100%; height:100%; object-fit:cover;" />` 
                : `<span style="color:var(--text-tertiary);">${UI.icon('camera', 28)}</span><span style="font-size:0.65rem; color:var(--text-tertiary); margin-top:4px;">Upload</span>`
              }
            </div>
            <input type="file" id="logoFileInput" accept="image/*" style="display:none;" onchange="handleLogoSelect(this)" />
            <div style="font-size:var(--text-xs); color:var(--text-tertiary); margin-top:6px;">${t('setup_logo_hint')}</div>
          </div>

          <!-- 2. Store Type Preset -->
          <div class="input-group" style="margin-bottom:16px;">
            <label for="shopTypeSelect">${t('setup_type_label')} *</label>
            <select id="shopTypeSelect" class="input-field" onchange="onShopTypeChange(this.value)">
              <option value="clothing" ${setupState.shopType === 'clothing' ? 'selected' : ''}>👕 ${t('setup_type_clothing')}</option>
              <option value="footwear" ${setupState.shopType === 'footwear' ? 'selected' : ''}>👟 ${t('setup_type_footwear')}</option>
              <option value="food" ${setupState.shopType === 'food' ? 'selected' : ''}>🍞 ${t('setup_type_food')}</option>
              <option value="electronics" ${setupState.shopType === 'electronics' ? 'selected' : ''}>📱 ${t('setup_type_electronics')}</option>
              <option value="general" ${setupState.shopType === 'general' ? 'selected' : ''}>🛒 ${t('setup_type_general')}</option>
              <option value="hardware" ${setupState.shopType === 'hardware' ? 'selected' : ''}>🔧 ${t('setup_type_hardware')}</option>
              <option value="medical" ${setupState.shopType === 'medical' ? 'selected' : ''}>💊 ${t('setup_type_medical')}</option>
              <option value="custom" ${setupState.shopType === 'custom' ? 'selected' : ''}>⚙️ ${t('setup_type_custom')}</option>
            </select>
          </div>

          <!-- 3. Shop Details Grid -->
          <div class="grid-2" style="margin-bottom:16px;">
            ${UI.inputGroup('setup_name_label', 'shopNameInput', { value: currentSettings.shopName || session?.shopName || '', required: true })}
            ${UI.inputGroup('setup_owner_label', 'ownerNameInput', { value: currentSettings.ownerName || '', required: true })}
          </div>

          <div class="grid-2" style="margin-bottom:16px;">
            ${UI.inputGroup('setup_phone_label', 'phoneInput', { value: currentSettings.phone || '', required: true, type: 'tel' })}
            ${UI.inputGroup('setup_gst_label', 'gstInput', { value: currentSettings.gstNumber || '', placeholder: 'e.g. 29AAAAA0000A1Z5' })}
          </div>

          <div class="input-group" style="margin-bottom:20px;">
            <label for="addressInput">${t('setup_address_label')} *</label>
            <textarea id="addressInput" class="input-field" rows="2" required placeholder="Shop door number, street, city, pincode">${currentSettings.address || ''}</textarea>
          </div>

          <!-- 4. Default Categories preview based on type -->
          <div style="background:var(--bg-elevated); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:16px; margin-bottom:24px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span style="font-size:var(--text-sm); font-weight:600;">Suggested Categories</span>
              <span class="tag" id="typeTag">${setupState.shopType.toUpperCase()}</span>
            </div>
            <div id="categoryChips" style="display:flex; flex-wrap:wrap; gap:6px;">
              <!-- rendered by updateCategoryChips -->
            </div>
          </div>

          <button type="submit" id="finishSetupBtn" class="btn-primary" style="width:100%; height:52px; font-size:var(--text-base); font-weight:700; display:flex; align-items:center; justify-content:center; gap:8px;">
            <span>${t('setup_finish')}</span>
            ${UI.icon('arrowRight', 18)}
          </button>

        </form>
      </div>

    </div>
  `;

  updateCategoryChips(setupState.shopType);
});

function handleLogoSelect(input) {
  const file = input.files[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    Toast.show('Image is too large. Please select an image under 2MB.');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    // Compress via canvas to max 256x256
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxDim = 256;
      let w = img.width;
      let h = img.height;
      if (w > h) {
        if (w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
      } else {
        if (h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      setupState.logoBase64 = canvas.toDataURL('image/jpeg', 0.85);

      const preview = document.getElementById('logoPreviewBox');
      if (preview) {
        preview.innerHTML = `<img src="${setupState.logoBase64}" style="width:100%; height:100%; object-fit:cover;" />`;
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function onShopTypeChange(type) {
  setupState.shopType = type;
  const tag = document.getElementById('typeTag');
  if (tag) tag.textContent = type.toUpperCase();
  updateCategoryChips(type);
}

function updateCategoryChips(type) {
  const chipsEl = document.getElementById('categoryChips');
  if (!chipsEl) return;
  const preset = PRESETS_BY_TYPE[type] || PRESETS_BY_TYPE.general;
  chipsEl.innerHTML = preset.categories.map(cat => `
    <span class="tag" style="background:var(--bg-card); border:1px solid var(--border-color); color:var(--text-primary);">
      ${cat}
    </span>
  `).join('');
}

async function saveSetup(e) {
  e.preventDefault();
  const btn = document.getElementById('finishSetupBtn');
  btn.disabled = true;

  try {
    const shopType = setupState.shopType;
    const preset = PRESETS_BY_TYPE[shopType] || PRESETS_BY_TYPE.general;

    const settings = {
      id: 'current_settings',
      shopName: document.getElementById('shopNameInput').value.trim(),
      ownerName: document.getElementById('ownerNameInput').value.trim(),
      phone: document.getElementById('phoneInput').value.trim(),
      address: document.getElementById('addressInput').value.trim(),
      gstNumber: document.getElementById('gstInput').value.trim().toUpperCase(),
      logo: setupState.logoBase64,
      shopType: shopType,
      currency: '₹',
      categories: preset.categories,
      units: preset.units,
      applicableFields: preset.fields,
      invoicePrefix: 'INV',
      nextInvoiceNum: 1001,
      isConfigured: true,
      updatedAt: new Date().toISOString()
    };

    await DB.saveShopSettings(settings);
    Toast.show(t('success') + ' — ' + t('setup_finish'));
    Router.navigate('/dashboard');
  } catch (err) {
    console.error('Save setup error:', err);
    Toast.show(t('error') + ': ' + err.message);
    btn.disabled = false;
  }
}
