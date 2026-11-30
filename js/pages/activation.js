/**
 * Activation Page
 * CRED-inspired high-contrast dark card with license validation
 */

Router.register('/activation', async (container) => {
  container.innerHTML = `
    <div style="min-height:85vh; display:flex; flex-direction:column; justify-content:center; align-items:center; padding:16px;">
      
      <div style="text-align:center; margin-bottom:28px;">
        <div style="width:84px; height:84px; margin:0 auto 16px; border-radius:24px; background:linear-gradient(135deg, #1A1A1A, #121212); border:1px solid var(--border-color); display:flex; align-items:center; justify-content:center; box-shadow:0 12px 36px rgba(0,0,0,0.6); overflow:hidden; padding:10px;">
          <img src="assets/icons/icon.svg" style="width:100%; height:100%; object-fit:contain;" alt="BizTrack Logo" />
        </div>
        <h1 style="font-size:var(--text-3xl); font-weight:900; letter-spacing:-0.5px; margin-bottom:6px; background:linear-gradient(135deg, #FFFFFF, #B0B0B0); -webkit-background-clip:text; -webkit-text-fill-color:transparent;">
          Biz<span style="color:var(--accent-primary); -webkit-text-fill-color:var(--accent-primary);">Track</span>
        </h1>
        <div style="color:var(--accent-primary); font-size:var(--text-xs); font-weight:600; letter-spacing:0.5px; margin-bottom:4px;">
          ${t('act_tagline')}
        </div>
        <p style="color:var(--text-secondary); font-size:var(--text-xs); max-width:320px; line-height:1.5;">
          ${t('act_subtitle')}
        </p>
      </div>

      <div class="card" style="width:100%; max-width:420px; border-radius:var(--radius-xl); padding:28px 24px; position:relative; overflow:hidden;">
        
        <div style="position:absolute; top:0; left:0; right:0; height:3px; background:var(--gradient-primary);"></div>

        <form id="activationForm" onsubmit="handleActivation(event)">
          <div class="input-group" style="margin-bottom:20px;">
            <label for="licenseKeyInput" style="font-size:var(--text-xs); text-transform:uppercase; letter-spacing:1px; color:var(--text-tertiary);">
              License Key / ಲೈಸೆನ್ಸ್ ಕೀ
            </label>
            <input 
              type="text" 
              id="licenseKeyInput" 
              class="input-field" 
              placeholder="${t('act_placeholder')}" 
              autocomplete="off" 
              spellcheck="false"
              required
              style="font-family:var(--font-mono); font-size:1.15rem; font-weight:600; text-align:center; letter-spacing:2px; text-transform:uppercase; height:56px;"
              oninput="formatKeyInput(this)"
            />
          </div>

          <button 
            type="submit" 
            id="activateBtn" 
            class="btn-primary" 
            style="width:100%; height:52px; font-size:var(--text-base); font-weight:700; letter-spacing:0.5px; display:flex; align-items:center; justify-content:center; gap:8px;"
          >
            <span>${t('act_activate')}</span>
            ${UI.icon('arrowRight', 18)}
          </button>
        </form>

        <div style="margin-top:24px; padding-top:20px; border-top:1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <button 
            type="button" 
            class="btn-icon" 
            onclick="AppUpdate.syncLatestCode(this)" 
            title="Sync latest code from GitHub Pages"
            style="font-size:var(--text-xs); width:auto; padding:6px 12px; border-radius:20px; border:1px solid var(--border-color); color:var(--text-secondary); display:flex; align-items:center; gap:6px;"
          >
            <span class="sync-icon" style="display:inline-flex; align-items:center;">${UI.icon('refresh', 14)}</span> 
            <span>${t('sync_code_btn')}</span>
          </button>
          <button 
            type="button" 
            class="btn-icon" 
            onclick="UI.toggleLanguageModal()" 
            style="font-size:var(--text-xs); width:auto; padding:6px 12px; border-radius:20px; border:1px solid var(--border-color); color:var(--text-secondary); display:flex; align-items:center; gap:6px;"
          >
            ${UI.icon('globe', 14)}
            <span>${getCurrentLang() === 'en' ? 'ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ' : 'Switch to English'}</span>
          </button>
        </div>

      </div>

      <div style="margin-top:24px; text-align:center;">
        <span style="font-size:var(--text-xs); color:var(--text-tertiary);">
          Demo Shop Key: <code style="color:var(--accent-primary); font-family:var(--font-mono); background:#121212; padding:3px 6px; border-radius:6px;">SHOP-DEMO-TEST-2026</code>
        </span>
      </div>

    </div>
  `;
});

function formatKeyInput(input) {
  let val = input.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (val.length > 25) val = val.substring(0, 25);
  input.value = val;
}

async function handleActivation(e) {
  e.preventDefault();
  const input = document.getElementById('licenseKeyInput');
  const btn = document.getElementById('activateBtn');
  const rawKey = input.value.trim();

  if (!rawKey) return;

  btn.disabled = true;
  btn.innerHTML = `<span>${t('act_validating')}</span>`;

  try {
    const res = await Auth.validateKey(rawKey);

    if (res.valid) {
      Toast.show(t('act_success'));
      if (res.session.role === 'admin') {
        Router.navigate('/admin');
      } else {
        const settings = await DB.getShopSettings();
        if (!settings.isConfigured) {
          Router.navigate('/setup');
        } else {
          Router.navigate('/dashboard');
        }
      }
    } else {
      input.classList.add('shake');
      Toast.show(t('act_invalid'));
      setTimeout(() => input.classList.remove('shake'), 600);
      btn.disabled = false;
      btn.innerHTML = `<span>${t('act_activate')}</span> <span>→</span>`;
    }
  } catch (err) {
    console.error('Activation failure:', err);
    Toast.show(t('error') + ': ' + err.message);
    btn.disabled = false;
    btn.innerHTML = `<span>${t('act_activate')}</span> <span>→</span>`;
  }
}
