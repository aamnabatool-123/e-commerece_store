# storePK — Daraz-style Ecommerce Store (Starter)

A full-stack ecommerce marketplace app built from scratch, inspired by Daraz.
Zero external dependencies — pure Node.js backend + plain HTML/CSS/JS frontend.

## Features
- 🏠 Homepage with categories, search, and product grid
- 🛍️ Product detail pages
- 🛒 Shopping cart (persisted in browser localStorage)
- 💳 Checkout with shipping details (Cash on Delivery flow)
- 🔐 User registration & login (secure password hashing, token-based auth)
- 📦 Order history for customers
- 🛠️ Admin dashboard to add / edit / delete products
- No database setup required — data is stored in `data/db.json`
- No `npm install` required — uses only Node.js built-in modules

## Getting Started

1. Make sure you have [Node.js](https://nodejs.org/) installed (v14+).
2. Open a terminal in this folder.
3. Run:
   ```
   node server.js
   ```
4. Open your browser at: **http://localhost:3000**

## Default Admin Login
- Email: `admin@store.com`
- Password: `admin123`

Use this to access `/admin.html` and manage products.

## Project Structure
```
daraz-clone/
├── server.js              # Backend: HTTP server + REST API (no dependencies)
├── data/
│   └── db.json            # "Database" — products, users, orders (auto-updated)
└── public/                 # Frontend (served statically by server.js)
    ├── index.html          # Homepage
    ├── product.html        # Product detail page
    ├── cart.html           # Shopping cart
    ├── checkout.html       # Checkout / place order
    ├── order-success.html  # Order confirmation
    ├── login.html / register.html
    ├── orders.html         # Customer order history
    ├── admin.html          # Admin product management
    ├── css/style.css
    └── js/common.js        # Shared API client, auth, cart logic
```

## API Reference
| Method | Endpoint              | Description                       |
|--------|-----------------------|------------------------------------|
| GET    | /api/categories       | List categories                   |
| GET    | /api/products         | List products (`?category=&search=`) |
| GET    | /api/products/:id     | Get one product                   |
| POST   | /api/products         | Create product (admin)            |
| PUT    | /api/products/:id     | Update product (admin)            |
| DELETE | /api/products/:id     | Delete product (admin)            |
| POST   | /api/auth/register    | Register a new customer           |
| POST   | /api/auth/login       | Log in, returns token             |
| GET    | /api/me               | Get current logged-in user        |
| POST   | /api/orders           | Place an order (requires login)   |
| GET    | /api/orders           | Get own orders (all orders if admin) |

Auth uses a Bearer token in the `Authorization` header, stored in the browser's
localStorage after login.

## Where to Go Next
This is a solid, working foundation. Natural next steps as your store grows:
- Swap `data/db.json` for a real database (PostgreSQL, MongoDB) once you have
  more products/users than a JSON file can comfortably handle
- Add image uploads (currently uses image URLs)
- Add payment gateway integration (JazzCash, EasyPaisa, Stripe, etc.)
- Add seller accounts (multi-vendor marketplace, like real Daraz)
- Add product reviews & ratings from real customers
- Deploy to a host like Render, Railway, or a VPS

Just ask and I can help build any of these next.
