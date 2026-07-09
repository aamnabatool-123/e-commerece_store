# storePK — Full-Stack E-Commerce Marketplace

A lightweight, high-performance full-stack e-commerce marketplace web application inspired by the Daraz architecture. The project features a zero-dependency custom backend API paired with a responsive, native frontend layout.

## Core Features
- **Product Architecture:** Complete catalog browsing with category filters, dynamic search queries, and dedicated product details.
- **State Management:** Client-side shopping cart persistence leveraging browser localStorage.
- **Secure Authentication:** Custom user authentication implementation utilizing secure password hashing and stateless Bearer Token validation.
- **Transactional Flow:** Structured Checkout pipeline configured for Cash on Delivery (COD) workflows with automated customer order histories.
- **Admin Management Operations:** Secure administrative dashboard with fully integrated endpoints to create, update, and remove products.
- **Zero-Dependency Architecture:** Engineered entirely on Node.js native core modules and native web standards, requiring no third-party package dependencies.

## Tech Stack
- **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3 (Native Flexbox/Grid)
- **Backend:** Node.js (Core HTTP Module, File System Architecture)
- **Database:** Local JSON Flat-File Data Store (`data/db.json`)

## Project Directory Structure
```text
daraz-clone/
├── server.js               # Core HTTP Server & Custom RESTful API Core
├── data/
│   └── db.json             # Flat-file data store (Automated I/O operations)
└── public/                 # Static asset distribution directory
    ├── index.html          # Application storefront
    ├── product.html        # Product specification views
    ├── cart.html           # Persisted cart interfaces
    ├── checkout.html       # Order processing screen
    ├── order-success.html  # Transactional completion page
    ├── login.html          # Authentication portals
    ├── orders.html         # User account order registries
    └── admin.html          # Administrative inventory panel
    
    local Deployment Instructions
System Requirements
Node.js Environment (Runtime Version 14.0.0 or higher recommended)

Execution Steps
Clone or extract the project directory to your workspace.

Initialize a terminal prompt within the root environment path.

Boot up the local runtime application:
node server.js

Access the localized system using your preferred browser engine at: http://localhost:3000

Administrative Access Credentials
Access URL: http://localhost:3000/admin.html

Identifier: admin@store.com

Credentials: admin123

Author
Aamna Batool - University Student (BSCS) & Full-Stack Developer.