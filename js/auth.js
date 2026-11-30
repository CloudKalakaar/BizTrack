/**
 * Authentication & License Verification
 * Zero backend — client-side Web Crypto SHA-256 hash comparison.
 */

const Auth = {
  async hashKey(licenseKey) {
    if (!licenseKey) return '';
    const cleanKey = licenseKey.trim().toUpperCase();
    const encoder = new TextEncoder();
    const data = encoder.encode(cleanKey);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  },

  async validateKey(inputKey) {
    if (!inputKey || typeof inputKey !== 'string') {
      return { valid: false, message: 'Invalid input' };
    }

    const hash = await this.hashKey(inputKey);
    const users = (typeof LICENSED_USERS !== 'undefined') ? LICENSED_USERS : [];
    const matchedUser = users.find(u => u.keyHash.toLowerCase() === hash.toLowerCase());

    if (matchedUser) {
      const session = {
        keyHash: hash,
        role: matchedUser.role || 'shop',
        shopName: matchedUser.shopName || matchedUser.name || 'Store',
        gmail: matchedUser.gmail || '',
        shopType: matchedUser.shopType || 'general',
        plan: matchedUser.plan || 'standard',
        activatedAt: new Date().toISOString()
      };

      localStorage.setItem('shop_session', JSON.stringify(session));
      return { valid: true, user: matchedUser, session };
    }

    return { valid: false };
  },

  getSession() {
    try {
      const raw = localStorage.getItem('shop_session');
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session || !session.keyHash) return null;

      // Ensure key has not been revoked in config/licenses.js
      const users = (typeof LICENSED_USERS !== 'undefined') ? LICENSED_USERS : [];
      const user = users.find(u => u.keyHash.toLowerCase() === session.keyHash.toLowerCase());
      if (!user) {
        this.logout();
        return null;
      }

      return session;
    } catch (e) {
      console.error('Session retrieval error:', e);
      return null;
    }
  },

  isAdmin() {
    const session = this.getSession();
    return !!(session && session.role === 'admin');
  },

  logout() {
    localStorage.removeItem('shop_session');
    if (window.Router) {
      window.Router.navigate('/activation');
    } else {
      window.location.hash = '#/activation';
    }
  }
};

window.Auth = Auth;

