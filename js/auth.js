/**
 * Manajemen Autentikasi & Sesi Pengguna
 */

const SESSION_KEY = 'fbsi_user_session_v1';

const Auth = {
  getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  },

  async login(username, password) {
    const user = await API.login(username, password);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  logout() {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = 'index.html';
  },

  requireAuth(options = {}) {
    const user = this.getSession();
    if (!user) {
      window.location.href = 'index.html';
      return null;
    }
    if (options.adminOnly && user.role !== 'admin') {
      window.location.href = 'juri.html';
      return null;
    }
    return user;
  },

  setupNavbar(user) {
    const badge = document.getElementById('userBadge');
    if (badge) {
      const slotText = user.role === 'admin' ? 'Panitia' : `Juri ${user.juriSlot}`;
      badge.textContent = `${user.name} (${slotText})`;
    }

    const adminLink = document.getElementById('navAdminLink');
    if (adminLink && user.role === 'admin') {
      adminLink.style.display = 'inline-flex';
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.logout());
    }
  }
};

/**
 * Helper aman untuk mencegah XSS saat merender teks user ke DOM.
 */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

