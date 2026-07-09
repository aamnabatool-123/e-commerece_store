/**
 * Daraz-style Ecommerce Store — Backend
 * Pure Node.js, zero external dependencies.
 * Run with: node server.js
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = require('url');

const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// ---------- DB helpers ----------
function loadDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}
function saveDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// ---------- Auth helpers ----------
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}
function makeSalt() {
  return crypto.randomBytes(16).toString('hex');
}
function makeToken() {
  return crypto.randomBytes(32).toString('hex');
}
function getUserFromToken(db, req) {
  const auth = req.headers['authorization'];
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7);
  const userId = db.tokens[token];
  if (!userId) return null;
  return db.users.find(u => u.id === userId) || null;
}

// One-time fix: ensure seed admin has a real password ("admin123") on first run
function ensureAdminSeeded(db) {
  const admin = db.users.find(u => u.id === 'admin1');
  if (admin && admin.passwordHash === 'SEED_ADMIN') {
    const salt = makeSalt();
    admin.salt = salt;
    admin.passwordHash = hashPassword('admin123', salt);
    saveDB(db);
  }
}

// ---------- Response helpers ----------
function sendJSON(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let chunks = '';
    req.on('data', c => (chunks += c));
    req.on('end', () => {
      if (!chunks) return resolve({});
      try { resolve(JSON.parse(chunks)); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

// ---------- Static file serving ----------
const MIME = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon'
};
function serveStatic(req, res, pathname) {
  let filePath = pathname === '/' ? '/index.html' : pathname;
  filePath = path.join(PUBLIC_DIR, filePath);
  if (!filePath.startsWith(PUBLIC_DIR)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      // SPA-ish fallback: try index.html for unknown non-api routes without extension
      if (!path.extname(pathname)) {
        return fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (e2, d2) => {
          if (e2) { res.writeHead(404); res.end('Not found'); }
          else { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(d2); }
        });
      }
      res.writeHead(404); return res.end('Not found');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

// ---------- API route handler ----------
async function handleApi(req, res, pathname, query) {
  const db = loadDB();
  ensureAdminSeeded(db);

  // GET /api/categories
  if (pathname === '/api/categories' && req.method === 'GET') {
    return sendJSON(res, 200, db.categories);
  }

  // GET /api/products?category=&search=
  if (pathname === '/api/products' && req.method === 'GET') {
    let items = db.products;
    if (query.category) items = items.filter(p => p.category === query.category);
    if (query.search) {
      const s = query.search.toLowerCase();
      items = items.filter(p => p.title.toLowerCase().includes(s));
    }
    return sendJSON(res, 200, items);
  }

  // GET /api/products/:id
  const productMatch = pathname.match(/^\/api\/products\/([^/]+)$/);
  if (productMatch && req.method === 'GET') {
    const prod = db.products.find(p => p.id === productMatch[1]);
    if (!prod) return sendJSON(res, 404, { error: 'Product not found' });
    return sendJSON(res, 200, prod);
  }

  // POST /api/products (admin only) - create
  if (pathname === '/api/products' && req.method === 'POST') {
    const user = getUserFromToken(db, req);
    if (!user || user.role !== 'admin') return sendJSON(res, 403, { error: 'Admin only' });
    const body = await readBody(req);
    const id = 'p' + (Date.now());
    const newProduct = {
      id,
      title: body.title || 'Untitled product',
      category: body.category || 'electronics',
      price: Number(body.price) || 0,
      originalPrice: Number(body.originalPrice) || Number(body.price) || 0,
      discount: Number(body.discount) || 0,
      rating: 0, sold: 0,
      stock: Number(body.stock) || 0,
      image: body.image || 'https://picsum.photos/seed/' + id + '/500/500',
      description: body.description || ''
    };
    db.products.push(newProduct);
    saveDB(db);
    return sendJSON(res, 201, newProduct);
  }

  // PUT /api/products/:id (admin only) - update
  if (productMatch && req.method === 'PUT') {
    const user = getUserFromToken(db, req);
    if (!user || user.role !== 'admin') return sendJSON(res, 403, { error: 'Admin only' });
    const idx = db.products.findIndex(p => p.id === productMatch[1]);
    if (idx === -1) return sendJSON(res, 404, { error: 'Product not found' });
    const body = await readBody(req);
    db.products[idx] = { ...db.products[idx], ...body };
    saveDB(db);
    return sendJSON(res, 200, db.products[idx]);
  }

  // DELETE /api/products/:id (admin only)
  if (productMatch && req.method === 'DELETE') {
    const user = getUserFromToken(db, req);
    if (!user || user.role !== 'admin') return sendJSON(res, 403, { error: 'Admin only' });
    db.products = db.products.filter(p => p.id !== productMatch[1]);
    saveDB(db);
    return sendJSON(res, 200, { success: true });
  }

  // POST /api/auth/register
  if (pathname === '/api/auth/register' && req.method === 'POST') {
    const body = await readBody(req);
    const { name, email, password } = body;
    if (!name || !email || !password) return sendJSON(res, 400, { error: 'Missing fields' });
    if (db.users.find(u => u.email === email)) return sendJSON(res, 400, { error: 'Email already registered' });
    const salt = makeSalt();
    const user = {
      id: 'u' + Date.now(), name, email,
      salt, passwordHash: hashPassword(password, salt),
      role: 'customer'
    };
    db.users.push(user);
    const token = makeToken();
    db.tokens[token] = user.id;
    saveDB(db);
    return sendJSON(res, 201, { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  }

  // POST /api/auth/login
  if (pathname === '/api/auth/login' && req.method === 'POST') {
    const body = await readBody(req);
    const { email, password } = body;
    const user = db.users.find(u => u.email === email);
    if (!user || hashPassword(password, user.salt) !== user.passwordHash) {
      return sendJSON(res, 401, { error: 'Invalid email or password' });
    }
    const token = makeToken();
    db.tokens[token] = user.id;
    saveDB(db);
    return sendJSON(res, 200, { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  }

  // GET /api/me
  if (pathname === '/api/me' && req.method === 'GET') {
    const user = getUserFromToken(db, req);
    if (!user) return sendJSON(res, 401, { error: 'Not authenticated' });
    return sendJSON(res, 200, { id: user.id, name: user.name, email: user.email, role: user.role });
  }

  // POST /api/orders (checkout)
  if (pathname === '/api/orders' && req.method === 'POST') {
    const user = getUserFromToken(db, req);
    if (!user) return sendJSON(res, 401, { error: 'Please log in to place an order' });
    const body = await readBody(req);
    const { items, shipping } = body;
    if (!items || !items.length) return sendJSON(res, 400, { error: 'Cart is empty' });
    let total = 0;
    const orderItems = items.map(it => {
      const prod = db.products.find(p => p.id === it.id);
      const qty = Math.max(1, Number(it.qty) || 1);
      const lineTotal = prod ? prod.price * qty : 0;
      total += lineTotal;
      if (prod) prod.stock = Math.max(0, prod.stock - qty), prod.sold += qty;
      return { id: it.id, title: prod ? prod.title : 'Unknown', price: prod ? prod.price : 0, qty };
    });
    const order = {
      id: 'o' + Date.now(),
      userId: user.id,
      items: orderItems,
      total,
      shipping: shipping || {},
      status: 'placed',
      createdAt: new Date().toISOString()
    };
    db.orders.push(order);
    saveDB(db);
    return sendJSON(res, 201, order);
  }

  // GET /api/orders (own orders, or all if admin)
  if (pathname === '/api/orders' && req.method === 'GET') {
    const user = getUserFromToken(db, req);
    if (!user) return sendJSON(res, 401, { error: 'Not authenticated' });
    const orders = user.role === 'admin' ? db.orders : db.orders.filter(o => o.userId === user.id);
    return sendJSON(res, 200, orders);
  }

  return sendJSON(res, 404, { error: 'Not found' });
}

// ---------- Server ----------
const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  if (pathname.startsWith('/api/')) {
    try {
      await handleApi(req, res, pathname, parsed.query);
    } catch (err) {
      console.error(err);
      sendJSON(res, 500, { error: 'Server error' });
    }
    return;
  }
  serveStatic(req, res, pathname);
});

server.listen(PORT, () => {
  console.log(`\n🛍️  Store running at http://localhost:${PORT}`);
  console.log(`   Admin login -> email: admin@store.com | password: admin123\n`);
});
