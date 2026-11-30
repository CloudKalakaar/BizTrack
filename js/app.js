/**
 * SPA Router & Core Application Shell
 */

const Toast = {
  timeoutId: null,
  show(message, duration = 3000) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');

    if (this.timeoutId) clearTimeout(this.timeoutId);
    this.timeoutId = setTimeout(() => {
      el.classList.remove('show');
    }, duration);
  }
};

const AppUpdate = {
  isUpdating: false,
  async syncLatestCode(btn = null) {
    if (this.isUpdating) return;
    this.isUpdating = true;

    const icon = btn ? (btn.querySelector('.sync-icon') || (btn.tagName === 'BUTTON' && btn.children.length > 0 ? btn.children[0] : btn)) : null;
    if (icon) icon.classList.add('rotating');
    Toast.show(t('sync_checking_updates') || 'Syncing latest code from GitHub Pages...');

    try {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const reg of registrations) {
          try {
            await reg.update();
            if (reg.waiting) {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
          } catch (e) {
            console.warn('SW update check error:', e);
          }
        }
      }

      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(name => caches.delete(name)));
      }

      Toast.show(t('sync_updated_reloading') || 'Latest version synced! Reloading...');

      setTimeout(() => {
        const cleanPath = window.location.pathname;
        const currentHash = window.location.hash || '';
        window.location.href = cleanPath + '?sync=' + Date.now() + currentHash;
      }, 700);

    } catch (err) {
      console.error('Update sync error:', err);
      window.location.reload();
    }
  }
};
window.AppUpdate = AppUpdate;

const Router = {
  routes: {},
  currentPage: null,

  register(path, handler) {
    this.routes[path] = handler;
  },

  navigate(path) {
    if (window.location.hash === '#' + path) {
      this._resolve();
    } else {
      window.location.hash = '#' + path;
    }
  },

  init() {
    window.addEventListener('hashchange', () => this._resolve());
    this._resolve();
  },

  async _resolve() {
    const rawHash = window.location.hash.slice(1);
    const hash = rawHash || '/activation';
    const session = Auth.getSession();

    // 1. If not logged in -> redirect to activation
    if (!session && hash !== '/activation') {
      return this.navigate('/activation');
    }

    // 2. If logged in and on activation -> redirect to appropriate home
    if (session && hash === '/activation') {
      if (session.role === 'admin') {
        return this.navigate('/admin');
      } else {
        const settings = await DB.getShopSettings();
        if (!settings.isConfigured) {
          return this.navigate('/setup');
        }
        return this.navigate('/dashboard');
      }
    }

    // 3. First time shop setup check
    if (session && session.role === 'shop' && hash !== '/setup' && hash !== '/activation') {
      const settings = await DB.getShopSettings();
      if (!settings.isConfigured) {
        return this.navigate('/setup');
      }
    }

    // 4. Role boundary enforcement
    if (session) {
      if (session.role === 'admin') {
        if (!hash.startsWith('/admin') && hash !== '/settings') {
          return this.navigate('/admin');
        }
      } else if (session.role === 'shop') {
        if (hash.startsWith('/admin')) {
          return this.navigate('/dashboard');
        }
      }
    }

    const handler = this.routes[hash];
    const container = document.getElementById('page-container');

    if (handler && container) {
      if (this.currentPage && this.currentPage !== hash) {
        container.classList.add('page-exit');
        await new Promise(r => setTimeout(r, 150));
      }

      container.innerHTML = '';
      container.classList.remove('page-exit');
      container.classList.add('page-enter');

      try {
        await handler(container);
      } catch (err) {
        console.error('Page render error:', err);
        container.innerHTML = `
          <div class="card" style="margin:40px auto; max-width:500px; text-align:center;">
            <h2 style="color:var(--accent-danger); margin-bottom:12px;">${t('error')}</h2>
            <p style="color:var(--text-secondary); margin-bottom:20px;">${err.message || 'Failed to render view.'}</p>
            <button class="btn-primary" onclick="Router.navigate('/dashboard')">${t('back')}</button>
          </div>
        `;
      }

      this.currentPage = hash;
      setTimeout(() => container.classList.remove('page-enter'), 300);
      this._updateNav(hash);
    } else if (container) {
      container.innerHTML = `
        <div class="empty-state" style="margin-top:60px;">
          <div style="font-size:3rem; margin-bottom:12px;">🧭</div>
          <h2>404 — Page Not Found</h2>
          <p style="color:var(--text-tertiary); margin:12px 0 24px;">The requested screen could not be located.</p>
          <button class="btn-primary" onclick="Router.navigate('/dashboard')">${t('dash_title')}</button>
        </div>
      `;
    }
  },

  _updateNav(currentPath) {
    const session = Auth.getSession();
    const appEl = document.getElementById('app');
    const bottomNav = document.getElementById('bottom-nav');
    const sideNav = document.getElementById('side-nav');

    const shouldShowNav = session && currentPath !== '/activation' && currentPath !== '/setup';

    if (appEl) {
      appEl.classList.toggle('nav-hidden', !shouldShowNav);
    }

    if (!shouldShowNav) {
      if (bottomNav) bottomNav.style.setProperty('display', 'none', 'important');
      if (sideNav) sideNav.style.setProperty('display', 'none', 'important');
      return;
    }

    if (bottomNav) bottomNav.style.removeProperty('display');
    if (sideNav) sideNav.style.removeProperty('display');

    this._renderNav(session.role, currentPath);
  },

  _renderNav(role, currentPath) {
    const bottomNav = document.getElementById('bottom-nav');
    const sideNav = document.getElementById('side-nav');

    let items = [];

    if (role === 'admin') {
      items = [
        { path: '/admin', icon: UI.icon('dashboard', 20), labelKey: 'nav_admin_overview' },
        { path: '/admin/licenses', icon: UI.icon('key', 20), labelKey: 'nav_admin_licenses' },
        { path: '/admin/shops', icon: UI.icon('store', 20), labelKey: 'nav_admin_shops' },
        { path: '/settings', icon: UI.icon('settings', 20), labelKey: 'nav_settings' }
      ];
    } else {
      items = [
        { path: '/dashboard', icon: UI.icon('dashboard', 20), labelKey: 'nav_home' },
        { path: '/inventory', icon: UI.icon('package', 20), labelKey: 'nav_inventory' },
        { path: '/new-sale', icon: UI.icon('plus', 24, 2.5), labelKey: 'nav_sell', isSellBtn: true },
        { path: '/invoices', icon: UI.icon('receipt', 20), labelKey: 'nav_invoices' },
        { path: '/settings', icon: UI.icon('settings', 20), labelKey: 'nav_more' }
      ];
    }

    if (bottomNav) {
      bottomNav.innerHTML = items.map(item => {
        const isActive = currentPath === item.path;
        if (item.isSellBtn) {
          return `
            <button class="nav-sell-btn" onclick="Router.navigate('${item.path}')" title="${t(item.labelKey)}">
              ${item.icon}
            </button>
          `;
        }
        return `
          <button class="nav-item ${isActive ? 'active' : ''}" onclick="Router.navigate('${item.path}')">
            <span>${item.icon}</span>
            <span>${t(item.labelKey)}</span>
          </button>
        `;
      }).join('');
    }

    if (sideNav) {
      sideNav.innerHTML = `
        <div style="width:40px; height:40px; border-radius:10px; background:#1A1A1A; display:flex; align-items:center; justify-content:center; margin-bottom:20px; cursor:pointer; padding:6px;" onclick="Router.navigate('${role === 'admin' ? '/admin' : '/dashboard'}')">
          <img src="assets/icons/icon.svg" style="width:100%; height:100%; object-fit:contain;" alt="BizTrack" />
        </div>
        ${items.map(item => {
          const isActive = currentPath === item.path;
          return `
            <button class="nav-item ${isActive ? 'active' : ''}" onclick="Router.navigate('${item.path}')" title="${t(item.labelKey)}">
              <span>${item.icon}</span>
              <span style="font-size:0.65rem; margin-top:2px;">${t(item.labelKey)}</span>
            </button>
          `;
        }).join('')}
      `;
    }
  }
};

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await DB.open();
  } catch (e) {
    console.error('Database initialization warning:', e);
  }
  Router.init();
});

window.Router = Router;
window.Toast = Toast;

