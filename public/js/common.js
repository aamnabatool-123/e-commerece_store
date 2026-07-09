// ---------- API helper ----------
const API = {
  base: '/api',
  async request(path, options = {}) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const res = await fetch(this.base + path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  },
  getProducts(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request('/products' + (qs ? '?' + qs : ''));
  },
  getProduct(id) { return this.request('/products/' + id); },
  getCategories() { return this.request('/categories'); },
  createProduct(data) { return this.request('/products', { method: 'POST', body: JSON.stringify(data) }); },
  updateProduct(id, data) { return this.request('/products/' + id, { method: 'PUT', body: JSON.stringify(data) }); },
  deleteProduct(id) { return this.request('/products/' + id, { method: 'DELETE' }); },
  register(data) { return this.request('/auth/register', { method: 'POST', body: JSON.stringify(data) }); },
  login(data) { return this.request('/auth/login', { method: 'POST', body: JSON.stringify(data) }); },
  me() { return this.request('/me'); },
  placeOrder(data) { return this.request('/orders', { method: 'POST', body: JSON.stringify(data) }); },
  getOrders() { return this.request('/orders'); }
};

// ---------- Auth helpers ----------
const Auth = {
  getUser() {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  },
  setSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/index.html';
  },
  isLoggedIn() { return !!localStorage.getItem('token'); }
};

// ---------- Cart helpers (stored in localStorage) ----------
const Cart = {
  get() {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  },
  save(items) {
    localStorage.setItem('cart', JSON.stringify(items));
    updateCartBadge();
  },
  add(productId, qty = 1) {
    const items = this.get();
    const existing = items.find(i => i.id === productId);
    if (existing) existing.qty += qty;
    else items.push({ id: productId, qty });
    this.save(items);
  },
  updateQty(productId, qty) {
    let items = this.get();
    items = items.map(i => (i.id === productId ? { ...i, qty: Math.max(1, qty) } : i));
    this.save(items);
  },
  remove(productId) {
    const items = this.get().filter(i => i.id !== productId);
    this.save(items);
  },
  clear() { this.save([]); },
  count() { return this.get().reduce((sum, i) => sum + i.qty, 0); }
};

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (badge) badge.textContent = Cart.count();
}

function money(n) {
  return 'Rs. ' + Number(n).toLocaleString();
}

// ---------- Render shared header ----------
function renderHeader() {
  const el = document.getElementById('site-header');
  if (!el) return;
  const user = Auth.getUser();
  el.innerHTML = `
    <div class="topbar"><div class="topbar-inner">
      <span>Welcome to StorePK — Pakistan's online marketplace</span>
      <span>Sell on StorePK | Help & Support</span>
    </div></div>
    <header class="main-header">
      <div class="header-inner">
        <a href="/index.html" class="logo">store<span style="color:#222">PK</span></a>
        <form class="search-bar" onsubmit="event.preventDefault(); window.location.href='/index.html?search=' + encodeURIComponent(this.q.value)">
          <input name="q" type="text" placeholder="Search products, brands and categories" />
          <button type="submit">🔍</button>
        </form>
        <div class="header-icons">
          ${user
            ? `<a href="/orders.html">📦 Orders</a>
               ${user.role === 'admin' ? `<a href="/admin.html">🛠️ Admin</a>` : ''}
               <a href="#" onclick="Auth.logout()">👤 ${user.name.split(' ')[0]} (Logout)</a>`
            : `<a href="/login.html">👤 Login</a>`
          }
          <a href="/cart.html">🛒 Cart <span class="cart-badge" id="cart-count">0</span></a>
        </div>
      </div>
    </header>
  `;
  updateCartBadge();
}

function renderCategoryNav(categories) {
  const el = document.getElementById('category-nav');
  if (!el) return;
  el.innerHTML = `
    <nav class="category-nav"><div class="category-nav-inner">
      ${categories.map(c => `<a href="/index.html?category=${c.id}">${c.icon} ${c.name}</a>`).join('')}
    </div></nav>
  `;
}

function renderFooter() {
  const el = document.getElementById('site-footer');
  if (!el) return;
  el.innerHTML = `<footer>© ${new Date().getFullYear()} storePK — a demo ecommerce app built from scratch.</footer>`;
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderFooter();
});
