# Scentify — Premium Perfume E-Commerce Platform 🌿

A full-stack MERN (MongoDB, Express, React, Node.js) e-commerce platform for luxury perfumes.

---

## ✨ Features

### User Features
- JWT Authentication (Register / Login)
- Browse & filter perfumes (brand, gender, fragrance type, price)
- Search functionality with text indexing
- Product details with image gallery
- Add to Cart with quantity control
- Wishlist system
- Coupon code validation with discount engine
- Place orders with stock verification
- Order history with status tracking
- Rate & review products
- Profile page with editable details
- Dark mode toggle

### Admin Dashboard
- Sales analytics with revenue charts
- Product CRUD with Cloudinary image upload
- Order management with status updates
- User management
- Coupon management (create/delete)
- Set "Featured Perfume of the Week"
- Low stock alerts

### Smart Features
- **Smart Recommendations**: Related perfumes by fragrance type or price range
- **Dynamic Discount Engine**: Coupon codes with expiry, usage limits, min order
- **Inventory Auto-Control**: Stock reduced on order, out-of-stock prevention
- **Review Sentiment Indicator**: Aggregated average rating & count
- **Featured Perfume of the Week**: Admin-controlled homepage highlight

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Styling | Vanilla CSS (custom design system) |
| State | Context API |
| Images | Cloudinary |
| Email | Nodemailer |
| Security | Helmet, express-rate-limit, express-validator |

---

## 📂 Project Structure

```
scentify/
├── server/
│   ├── config/          (db, cloudinary)
│   ├── controllers/     (7 controllers)
│   ├── middleware/       (auth, errorHandler)
│   ├── models/          (7 Mongoose schemas)
│   ├── routes/          (8 route files)
│   ├── utils/           (email helper)
│   ├── server.js        (entry point)
│   ├── seed.js          (sample data)
│   └── .env.example
├── client/
│   ├── src/
│   │   ├── api/         (Axios instance)
│   │   ├── components/  (Navbar, Footer, ProductCard, etc.)
│   │   ├── context/     (Auth, Cart, Theme)
│   │   ├── pages/       (10 pages + Admin sub-pages)
│   │   └── styles/      (design system)
│   └── vite.config.js
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account (for image uploads)

### 1. Clone & Install

```bash
# Backend
cd server
cp .env.example .env    # Edit with your credentials
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure Environment

Edit `server/.env`:
```env
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/scentify
JWT_SECRET=your_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
```

### 3. Seed Database

```bash
cd server
node seed.js
```
This creates: **12 perfumes**, **4 categories**, **2 coupons**, and **2 users**:
- Admin: `admin@scentify.com` / `admin123`
- User: `user@scentify.com` / `user123`

### 4. Run

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

Open **http://localhost:5173**

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register user |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | User | Get profile |
| PUT | `/api/auth/profile` | User | Update profile |
| GET | `/api/products` | — | List (filter, search, paginate) |
| GET | `/api/products/featured` | — | Featured product |
| GET | `/api/products/brands` | — | All brands |
| GET | `/api/products/:id` | — | Product detail |
| GET | `/api/products/:id/recommendations` | — | Smart recommendations |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| POST | `/api/orders` | User | Place order |
| GET | `/api/orders/my-orders` | User | User's orders |
| GET | `/api/orders` | Admin | All orders |
| PUT | `/api/orders/:id/status` | Admin | Update status |
| POST | `/api/reviews/:productId` | User | Add review |
| GET | `/api/reviews/:productId` | — | Get reviews |
| GET | `/api/wishlist` | User | Get wishlist |
| POST | `/api/wishlist` | User | Add to wishlist |
| DELETE | `/api/wishlist/:productId` | User | Remove |
| POST | `/api/coupons/validate` | User | Validate coupon |
| POST | `/api/coupons` | Admin | Create coupon |
| GET | `/api/coupons` | Admin | List coupons |
| DELETE | `/api/coupons/:id` | Admin | Delete coupon |
| GET | `/api/admin/stats` | Admin | Dashboard stats |
| GET | `/api/admin/users` | Admin | All users |
| PUT | `/api/admin/featured/:id` | Admin | Set featured |
| POST | `/api/upload` | Admin | Upload image |

---

## 🌐 Deployment Guide

### MongoDB Atlas
1. Go to [mongodb.com/atlas](https://mongodb.com/atlas) → Create free cluster
2. Database Access → Create user with password
3. Network Access → Allow from anywhere (`0.0.0.0/0`)
4. Copy connection string → Update `MONGO_URI` in `.env`

### Deploy Backend on Render
1. Go to [render.com](https://render.com) → New Web Service
2. Connect your GitHub repo
3. **Root Directory**: `server`
4. **Build Command**: `npm install`
5. **Start Command**: `node server.js`
6. Add environment variables from `.env`
7. Deploy

### Deploy Frontend on Render
1. New Static Site
2. **Root Directory**: `client`
3. **Build Command**: `npm install && npm run build`
4. **Publish Directory**: `dist`
5. Add environment variable: `VITE_API_URL=https://your-backend.onrender.com`
6. Update Vite config proxy to point to the API URL
7. Deploy

---

## 📜 License

MIT — Built with ❤️ for the fragrance community.
