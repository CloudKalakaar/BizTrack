/**
 * Admin License Manager
 * In-browser license key generator using Web Crypto API & licenses directory
 */

let lastGeneratedLicense = null;

Router.register('/admin/licenses', async (container) => {
  const users = (typeof LICENSED_USERS !== 'undefined') ? LICENSED_USERS : [];

  container.innerHTML = `
    <div style="padding-bottom:80px;">
      ${UI.pageHeader('admin_licenses', { back: true })}

      <!-- Generator Card -->
      <div class="card" style="margin-bottom:24px; padding:20px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <h2 style="font-size:var(--text-base); font-weight:700;">${t('admin_generate_key')}</h2>
          <span class="badge badge-info">Web Crypto</span>
        </div>

        <form id="genKeyForm" onsubmit="generateNewKey(event)">
          <div class="grid-2" style="margin-bottom:12px;">
            <div class="input-group">
              <label>${t('admin_shop_name')} *</label>
              <input type="text" id="genShopName" class="input-field" required placeholder="e.g. Royal Footwear" />
            </div>
            <div class="input-group">
              <label>${t('admin_gmail')} *</label>
              <input type="email" id="genGmail" class="input-field" required placeholder="e.g. royal.footwear@gmail.com" />
            </div>
          </div>

          <div class="grid-2" style="margin-bottom:16px;">
            <div class="input-group">
              <label>${t('admin_shop_type')} *</label>
              <select id="genShopType" class="input-field" required>
                <option value="clothing">👕 Clothing & Apparel</option>
                <option value="footwear">👟 Footwear & Shoes</option>
                <option value="food">🍞 Food & Groceries</option>
                <option value="electronics">📱 Electronics & Mobile</option>
                <option value="general" selected>🛒 General Goods</option>
                <option value="hardware">🔧 Hardware & Tools</option>
                <option value="medical">💊 Medical & Pharmacy</option>
                <option value="custom">⚙️ Custom</option>
              </select>
            </div>
            <div class="input-group">
              <label>Plan Tier</label>
              <select id="genPlan" class="input-field">
                <option value="standard">Standard License</option>
                <option value="pro" selected>Pro Lifetime</option>
              </select>
            </div>
          </div>

          <button type="submit" id="generateBtn" class="btn-primary" style="width:100%; height:48px; font-weight:700; display:flex; align-items:center; justify-content:center; gap:8px;">
            ${UI.icon('key', 16)}
            <span>Generate Key & Hash</span>
          </button>
        </form>

        <!-- Result Box (Hidden initially) -->
        <div id="genResultBox" style="display:none; margin-top:20px; background:var(--bg-elevated); border:1px solid var(--accent-primary); border-radius:var(--radius-lg); padding:16px;">
          <div style="font-size:var(--text-xs); color:var(--text-tertiary); margin-bottom:4px; text-transform:uppercase;">
            Generated License Key (Share with Shop):
          </div>
          <div id="displayKey" style="font-family:var(--font-mono); font-size:1.3rem; font-weight:800; color:var(--accent-primary); letter-spacing:1px; margin-bottom:12px; word-break:break-all;">
            SHOP-XXXX-XXXX-XXXX
          </div>

          <div style="font-size:var(--text-xs); color:var(--text-tertiary); margin-bottom:4px; text-transform:uppercase;">
            SHA-256 Hash (For config/licenses.js):
          </div>
          <div id="displayHash" style="font-family:var(--font-mono); font-size:0.75rem; color:var(--text-secondary); word-break:break-all; margin-bottom:16px; background:var(--bg-card); padding:8px; border-radius:6px;">
            ...
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <button class="btn-secondary" onclick="copyGeneratedKey()" style="padding:8px; font-size:var(--text-xs); display:flex; align-items:center; justify-content:center; gap:6px;">
              ${UI.icon('copy', 14)}
              <span>${t('admin_copy_key')}</span>
            </button>
            <button class="btn-secondary" onclick="copyConfigSnippet()" style="padding:8px; font-size:var(--text-xs); display:flex; align-items:center; justify-content:center; gap:6px;">
              ${UI.icon('copy', 14)}
              <span>${t('admin_copy_config')}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Existing Keys List -->
      <div class="card" style="padding:18px;">
        <h3 style="font-size:var(--text-base); font-weight:700; margin-bottom:14px;">
          Configured Keys (${users.length})
        </h3>

        <div style="display:flex; flex-direction:column; gap:10px;">
          ${users.map((u, idx) => `
            <div style="padding:12px; background:var(--bg-elevated); border-radius:var(--radius-md); border:1px solid var(--border-color);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <span style="font-weight:700; font-size:var(--text-sm);">${u.shopName || u.name}</span>
                <span class="badge ${u.role === 'admin' ? 'badge-danger' : 'badge-info'}" style="text-transform:uppercase; font-size:0.65rem;">
                  ${u.role}
                </span>
              </div>
              <div style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:4px;">
                Gmail: <span style="font-family:var(--font-mono); color:var(--text-primary);">${u.gmail}</span>
              </div>
              <div style="font-size:0.7rem; font-family:var(--font-mono); color:var(--text-tertiary); word-break:break-all;">
                Hash: ${u.keyHash}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

    </div>
  `;
});

async function generateNewKey(e) {
  e.preventDefault();
  const shopName = document.getElementById('genShopName').value.trim();
  const gmail = document.getElementById('genGmail').value.trim().toLowerCase();
  const shopType = document.getElementById('genShopType').value;
  const plan = document.getElementById('genPlan').value;

  // Generate 16 char key in format SHOP-XXXX-XXXX-XXXX
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const segments = [];
  const randomArray = new Uint8Array(12);
  crypto.getRandomValues(randomArray);

  for (let s = 0; s < 3; s++) {
    let seg = '';
    for (let i = 0; i < 4; i++) {
      seg += chars[randomArray[s * 4 + i] % chars.length];
    }
    segments.push(seg);
  }

  const generatedKey = `SHOP-${segments.join('-')}`;
  const keyHash = await Auth.hashKey(generatedKey);

  lastGeneratedLicense = {
    key: generatedKey,
    keyHash,
    role: 'shop',
    gmail,
    shopName,
    shopType,
    plan,
    addedOn: new Date().toISOString().slice(0, 10)
  };

  document.getElementById('displayKey').textContent = generatedKey;
  document.getElementById('displayHash').textContent = keyHash;
  document.getElementById('genResultBox').style.display = 'block';

  Toast.show('Key generated successfully!');
}

function copyGeneratedKey() {
  if (!lastGeneratedLicense) return;
  navigator.clipboard.writeText(lastGeneratedLicense.key).then(() => {
    Toast.show('License Key copied to clipboard!');
  });
}

function copyConfigSnippet() {
  if (!lastGeneratedLicense) return;
  const snippet = `  {
    keyHash: "${lastGeneratedLicense.keyHash}",
    role: "shop",
    gmail: "${lastGeneratedLicense.gmail}",
    shopName: "${lastGeneratedLicense.shopName}",
    shopType: "${lastGeneratedLicense.shopType}",
    plan: "${lastGeneratedLicense.plan}",
    addedOn: "${lastGeneratedLicense.addedOn}"
  },`;

  navigator.clipboard.writeText(snippet).then(() => {
    Toast.show('Config snippet copied! Paste into config/licenses.js');
  });
}
