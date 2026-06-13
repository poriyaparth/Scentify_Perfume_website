# Scentify Code Walkthrough

This document explains the Scentify codebase from start to end in execution order.
It focuses on the JavaScript and JSX logic files that make the app work.
The CSS files in `client/src/pages/*.css`, `client/src/components/*.css`, and `client/src/styles/index.css` are responsible for styling and visual layout.

## 1. High-Level Architecture

Scentify is a full-stack MERN application:

- Frontend: React + Vite in `client/`
- Backend: Express + Node.js in `server/`
- Database: MongoDB via Mongoose
- AI: Gemini API for recommendations and chat
- Media: Cloudinary for image uploads
- Auth: JWT with password hashing using bcrypt

Request flow:

1. Browser opens React app.
2. React page calls helper functions from `client/src/api/index.js`.
3. Axios sends requests to `/api/...`.
4. Express route files map the request to a controller.
5. Controller talks to Mongoose models and external services.
6. JSON response returns to the frontend.
7. React updates state and re-renders UI.

## 2. Frontend Startup Flow

### `client/src/main.jsx`

This is the frontend entry point.

- Imports global styles from `client/src/styles/index.css`
- Creates the React root
- Renders `<App />` inside `StrictMode`

### `client/src/App.jsx`

This is the main frontend composition file.

It does four important things:

1. Wraps the app with providers:
   - `ThemeProvider`
   - `AuthProvider`
   - `CartProvider`
2. Sets up React Router.
3. Decides when to show shared layout parts like navbar, footer, and chatbot.
4. Defines all routes.

Important route groups:

- Public pages:
  - `/`
  - `/products`
  - `/products/:id`
  - `/login`
  - `/register`
  - `/recommend`
- Protected user pages:
  - `/checkout`
  - `/orders`
  - `/wishlist`
  - `/profile`
- Protected admin area:
  - `/admin/*`

`AppLayout()` checks `location.pathname.startsWith('/admin')`.
If the page is an admin page, it hides the normal navbar/footer/chatbot and lets the admin layout take over.

### `client/vite.config.js`

This config lets the frontend call the backend locally without CORS issues during development.

- Frontend runs on `5173`
- Requests starting with `/api` are proxied to `http://localhost:5001`

## 3. Global Frontend State

### `client/src/api/index.js`

This file is the frontend API layer.

What it does:

- Creates a shared Axios instance
- Reads `VITE_API_URL` if deployed
- Defaults to `/api` for local development
- Automatically attaches JWT token from `localStorage`
- Handles `401 Unauthorized` by clearing local auth data and redirecting to `/login`

It exports small helper functions for every backend action, such as:

- `loginUser`
- `registerUser`
- `getProducts`
- `createOrder`
- `getWishlist`
- `adminGetStats`
- `getAIRecommendations`
- `chatWithAi`

This keeps page files simple because pages only call named functions instead of writing raw Axios code each time.

### `client/src/context/AuthContext.jsx`

This manages logged-in user state.

Startup logic:

- On first load, it checks `localStorage` for `scentify_token`
- If token exists, it calls `getMe()`
- If valid, user info is stored in React state
- If invalid, local storage is cleared

Exposed values:

- `user`
- `setUser`
- `loading`
- `login(userData, token)`
- `logout()`
- `isAdmin`

### `client/src/context/CartContext.jsx`

This manages cart data entirely on the frontend using `localStorage`.

Important behaviors:

- Loads saved cart from `scentify_cart`
- Saves cart back whenever it changes
- `addToCart()` merges duplicate products and respects stock limits
- `updateQuantity()` edits quantity
- `removeFromCart()` removes one item
- `clearCart()` empties the cart

Derived values:

- `cartTotal`
- `cartCount`

### `client/src/context/ThemeContext.jsx`

This controls dark mode.

- Reads saved theme from `localStorage`
- Writes `data-theme="dark"` or `data-theme="light"` to the `<html>` element
- CSS variables in `client/src/styles/index.css` react to that theme attribute

## 4. Shared Frontend Components

### `client/src/components/ProtectedRoute.jsx`

This file protects routes.

- `ProtectedRoute` only allows logged-in users
- `AdminRoute` only allows logged-in admins
- If auth is still loading, it shows a spinner
- If user is unauthorized, it redirects

### `client/src/components/Navbar.jsx`

Main site navigation.

It uses:

- `AuthContext` to show login/logout/profile/admin links
- `CartContext` to show cart count
- `ThemeContext` for theme toggle

Behavior:

- Regular users see shop, AI picks, wishlist, and orders
- Admin sees admin dashboard link
- On logout it clears auth state and navigates to `/login`

### `client/src/components/ProductCard.jsx`

Reusable perfume preview card used across home, product lists, and recommendations.

Key logic:

- Calculates effective price using `discountPrice || price`
- Shows discount, low stock, or sold out badges
- Calls `addToCart()` from cart context
- Calls `addToWishlist()` from API
- Blocks wishlist if user is not logged in

### `client/src/components/Chatbot.jsx`

This is the Kira AI floating chat widget.

Rules:

- Hidden for guests
- Hidden for admins
- Visible only to signed-in non-admin users

Flow:

1. User types a message.
2. Chat message is immediately added to local state.
3. Previous conversation history is converted into Gemini-compatible format.
4. `chatWithAi()` sends message and history to backend.
5. Backend responds with AI reply.
6. Reply is added to message list.

### `client/src/components/Footer.jsx`

Static footer with navigation links and social links.

### `client/src/components/ScrollToTop.jsx`

Simple utility component that calls `window.scrollTo(0, 0)` whenever the route path changes.

## 5. Frontend Pages

### `client/src/pages/Home.jsx`

This is the landing page.

On mount it loads:

- featured product
- top rated products
- newest products

It builds multiple homepage sections:

- hero section
- fragrance categories
- featured perfume of the week
- top rated products
- new arrivals
- gender sections
- promo banner
- USP strip

It is mostly presentation plus API-driven product sections.

### `client/src/pages/Products.jsx`

This is the collection page.

Main logic:

- Reads search params from URL
- Maintains filters in state
- Fetches available brands
- Calls `getProducts(params)` whenever filters change

Supported filters:

- search text
- gender
- fragrance type
- brand
- min/max price
- sort
- pagination

### `client/src/pages/ProductDetail.jsx`

This is one of the richest pages in the app.

On mount it loads:

- product details
- recommendations
- reviews

Main features:

- image gallery
- quantity selector
- add to cart
- add to wishlist
- review form
- review list
- recommendation section
- sample purchase mode
- scent notes explorer

Special logic:

- Selecting `2ml` or `5ml` sample changes cart pricing logic
- Notes are split visually into top, heart, and base sections
- Review submission updates displayed rating and review count immediately

### `client/src/pages/Auth.jsx`

This file contains four components:

- `Login`
- `Register`
- `ForgotPassword`
- `ResetPassword`

Important behaviors:

- Calls backend auth APIs
- Saves token and user through `AuthContext.login()`
- Supports Google Sign-In through Google Identity Services
- Forgot password sends email
- Reset password uses token from URL

### `client/src/pages/Cart.jsx`

This page reads everything from `CartContext`.

It:

- lists cart items
- allows quantity updates
- removes items
- computes free shipping threshold
- sends users to checkout

### `client/src/pages/Checkout.jsx`

This page converts frontend cart data into backend order data.

Main flow:

1. User fills shipping address.
2. User selects payment method.
3. User optionally validates coupon.
4. `handleSubmit()` transforms each cart item into backend-friendly `orderItems`.
5. Calls `createOrder()`.
6. On success clears cart and navigates to `/orders`.

Important note:

- Coupon validation already increments coupon usage on the backend.
- Order placement separately stores coupon metadata on the order.

### `client/src/pages/Orders.jsx`

This page shows order history for the current user.

Features:

- loads orders from backend
- expandable order cards
- tracking timeline
- shipping address block
- price breakdown
- invoice download using `generatePDFInvoice()`

### `client/src/pages/Wishlist.jsx`

This page:

- fetches the user wishlist
- removes items from wishlist
- allows adding wishlist items directly to cart

### `client/src/pages/Profile.jsx`

This page lets the user update:

- name
- phone
- address

It calls `updateProfile()` and then updates shared auth state with `setUser()`.

### `client/src/pages/Recommend.jsx`

This is the AI perfume advisor page.

Flow:

1. User fills preference form.
2. Frontend validates required fields.
3. Sends preferences to `/api/ai/recommend`.
4. Displays AI-picked products.
5. Each result can include `aiReason`.

### `client/src/pages/Admin.jsx`

This file contains the whole admin interface and nested admin pages:

- `Dashboard`
- `AdminProducts`
- `AdminOrders`
- `AdminUsers`
- `AdminCoupons`

#### Dashboard

Loads stats and displays:

- revenue
- order counts
- product counts
- user counts
- monthly revenue graph
- low stock alerts

#### AdminProducts

Supports:

- product listing
- search
- create product
- edit product
- delete product
- upload image to Cloudinary
- set featured product

The form writes directly to product APIs.

#### AdminOrders

Shows all orders and allows admin to:

- search orders
- inspect items
- update order status
- see 7-day return-window status

#### AdminUsers

Lets admin:

- list users
- search users
- block/unblock users

Admins cannot block another admin.

#### AdminCoupons

Lets admin:

- create coupons
- edit coupons
- delete coupons
- track usage and expiry

### `client/src/pages/StaticPages.jsx`

Contains content-heavy pages:

- About Us
- Contact Us
- FAQs
- Shipping Policy
- Returns & Exchange
- Privacy Policy
- Terms of Service

Most are static informational pages with small interactive parts like FAQ toggles and contact form toast feedback.

### `client/src/utils/invoiceGenerator.js`

This file generates PDF invoices using `jspdf` and `jspdf-autotable`.

It:

- formats seller and buyer details
- creates order table
- calculates GST display
- adds totals and summary rows
- converts number totals into words
- downloads a polished invoice for the order

## 6. Backend Startup Flow

### `server/server.js`

This is the backend entry point.

Execution order:

1. Load environment variables with `dotenv`
2. Connect to MongoDB using `connectDB()`
3. Create Express app
4. Attach security middleware:
   - `helmet`
   - `cors`
   - `express-rate-limit`
5. Enable JSON and URL-encoded body parsing
6. Mount all route groups
7. Add health check endpoint
8. Add global error handler
9. Start server

Mounted route groups:

- `/api/auth`
- `/api/products`
- `/api/orders`
- `/api/reviews`
- `/api/wishlist`
- `/api/coupons`
- `/api/admin`
- `/api/upload`
- `/api/ai`

### `server/config/db.js`

Connects to MongoDB using Mongoose and exits process on failure.

### `server/config/cloudinary.js`

Configures Cloudinary and multer storage.

Important details:

- Upload folder is `aromaverse`
- Allowed file formats: `jpg`, `jpeg`, `png`, `webp`
- Images are transformed to max `800x800`

## 7. Backend Middleware

### `server/middleware/auth.js`

Contains:

- `protect`: verifies JWT from `Authorization: Bearer <token>`
- `admin`: allows only users whose role is `admin`

`protect` also fetches the current user record and stores it on `req.user`.

### `server/middleware/errorHandler.js`

Central error-to-response translator.

It converts:

- bad Mongo IDs
- duplicate keys
- validation errors
- JWT errors

into cleaner JSON responses.

## 8. Database Models

### `server/models/User.js`

Stores user identity and account data.

Important fields:

- `name`
- `email`
- `password`
- `googleId`
- `role`
- `isBlocked`
- `phone`
- `address`
- password reset fields

Important methods/hooks:

- pre-save password hashing
- `comparePassword()`
- `generateToken()`
- `createPasswordResetToken()`

### `server/models/Product.js`

Stores perfume data.

Important fields:

- name, brand, description
- price and discountPrice
- images
- gender
- fragranceType
- volume
- stock
- ratings and numReviews
- isFeatured
- notes, moodTags, occasionTags, seasonTags

Indexes:

- text search index on `name`, `brand`, `description`
- compound index on `fragranceType` and `price`

### `server/models/Order.js`

Stores each placed order.

Important parts:

- nested `orderItems`
- `shippingAddress`
- `paymentMethod`
- `itemsPrice`
- `shippingPrice`
- `discountAmount`
- `totalPrice`
- `couponApplied`
- `status`
- timestamps and delivery metadata

### `server/models/Review.js`

Stores one review per user per product.

Key feature:

- unique compound index on `(user, product)`

After save or delete, it recalculates product average rating and review count.

### `server/models/Wishlist.js`

Stores one wishlist per user and keeps an array of product IDs.

### `server/models/Coupon.js`

Stores coupon rules:

- code
- percentage or fixed discount
- minimum order
- maximum uses
- expiry
- active flag

### `server/models/Category.js`

Stores product categories.
The app currently defines the relation and uses populate support, but the core storefront logic mainly filters by fragrance and gender instead of category.

## 9. Route Layer

Each route file is thin by design: it only maps URLs to controller functions and applies middleware.

### `server/routes/authRoutes.js`

Handles:

- register
- login
- Google auth
- forgot password
- reset password
- current user
- profile update

Also applies stricter auth rate limiting.

### `server/routes/productRoutes.js`

Handles:

- product listing
- featured product
- brand listing
- single product
- recommendations
- admin CRUD

### `server/routes/orderRoutes.js`

Handles:

- place order
- current user order history
- admin all-orders view
- admin status update

### `server/routes/reviewRoutes.js`

Handles add-review and get-reviews.

### `server/routes/wishlistRoutes.js`

Handles get/add/remove wishlist actions.

### `server/routes/couponRoutes.js`

Handles coupon validation and admin coupon management.

### `server/routes/adminRoutes.js`

Handles admin dashboard stats, user listing, featured product selection, and user block toggle.

### `server/routes/uploadRoutes.js`

Uses Cloudinary upload middleware and returns uploaded image URL plus public ID.

### `server/routes/aiRoutes.js`

Handles AI recommendations and chatbot requests.

## 10. Controller Logic

### `server/controllers/authController.js`

This file contains the complete auth flow.

#### `register`

- validates input
- checks for existing user
- creates user
- sends welcome email asynchronously
- returns JWT and minimal user data

#### `login`

- validates input
- loads user with password field
- blocks blocked users
- rejects Google-only accounts if password login is attempted
- compares password
- returns JWT and user data

#### `googleAuth`

- verifies Google credential through tokeninfo endpoint
- either updates existing user or creates a new one
- stores `googleId`
- returns JWT and user data

#### `getMe`

Returns the authenticated user from `req.user`.

#### `updateProfile`

Updates name, phone, address, and avatar.

#### `forgotPassword`

- finds user by email
- generates reset token
- hashes and stores token in DB
- emails reset link

#### `resetPassword`

- hashes token from URL
- matches stored token and expiry
- saves new password

### `server/controllers/productController.js`

#### `getProducts`

Builds MongoDB query using:

- text search
- brand
- gender
- fragrance type
- price range
- sort
- page and limit

Then:

- fetches products
- counts total
- enriches ratings with `withLiveReviewStats()`

#### `getProduct`

Finds one product and enriches its rating stats.

#### `getRecommendations`

Builds non-AI recommendations by matching:

- same fragrance type
- or similar price range

#### `getFeatured`

Returns the single `isFeatured` product.

#### Admin CRUD

- `createProduct`
- `updateProduct`
- `deleteProduct`

#### `getBrands`

Returns distinct brand names for frontend filter options.

### `server/controllers/orderController.js`

#### `createOrder`

This is a critical file for the business flow.

Step-by-step:

1. Reads order request.
2. Validates that items exist.
3. Loads each real product from database.
4. Verifies stock.
5. Recalculates price on server.
6. Special-cases sample sizes:
   - `2ml Sample` = 8% of main price
   - `5ml Sample` = 15% of main price
7. Calculates items total, shipping, discount, and final total.
8. Creates the order document.
9. Decreases product stock.
10. Sends order confirmation email asynchronously.

#### `getMyOrders`

Returns current user's orders with populated user and product info.

#### `getAllOrders`

Returns all orders for admin.

#### `updateOrderStatus`

Changes order status and stores `deliveredAt` when status becomes `Delivered`.

### `server/controllers/reviewController.js`

#### `addReview`

- ensures one review per user per product
- creates review
- populates reviewer name/avatar
- recalculates product rating stats

#### `getProductReviews`

Returns reviews newest first.

### `server/controllers/wishlistController.js`

#### `getWishlist`

Fetches user's wishlist and populates product fields.

#### `addToWishlist`

Creates wishlist if missing, prevents duplicates, and returns populated wishlist.

#### `removeFromWishlist`

Removes a product from wishlist and returns updated wishlist.

### `server/controllers/couponController.js`

#### `validateCoupon`

Checks:

- coupon exists
- active
- not expired
- max uses not exceeded
- minimum order amount met

Then calculates discount and increments `usedCount`.

Admin methods:

- `createCoupon`
- `getCoupons`
- `updateCoupon`
- `deleteCoupon`

### `server/controllers/adminController.js`

#### `getStats`

Collects dashboard metrics:

- total users
- total products
- total orders
- total revenue
- monthly revenue aggregates
- order status counts
- low stock products

#### `getUsers`

Returns users for admin table.

#### `setFeatured`

Clears existing featured product and marks the selected product as featured.

#### `toggleBlockUser`

Switches `isBlocked` for non-admin users.

### `server/controllers/aiController.js`

This connects the app to the Gemini-based smart layer.

#### `recommend`

Flow:

1. Validate preference fields.
2. Load in-stock products from DB.
3. Enrich with live review stats.
4. Send compact product catalog and user preferences to Gemini through `geminiService`.
5. If Gemini returns valid product IDs, load those products and attach AI reasons.
6. If Gemini fails, use a smart fallback:
   - strict budget handling
   - gender compatibility
   - optional fragrance-type lock
   - mood/occasion/season scoring
7. Return recommendations.

#### `chat`

Takes chatbot message plus conversation history and delegates reply generation to `chatWithKira()`.

## 11. Services and Utilities

### `server/services/geminiService.js`

Contains two main AI helpers:

- `getRecommendations(preferences, products)`
- `chatWithKira(history, message)`

#### `getRecommendations`

- transforms DB products into a compact catalog
- builds a strict prompt asking Gemini to choose only from real products
- requests JSON output
- safely parses model output using `extractJSON()`

#### `chatWithKira`

- starts a Gemini chat session
- sets a luxury perfume assistant system instruction
- returns plain text reply

### `server/utils/reviewStats.js`

This utility recalculates ratings directly from reviews instead of trusting stale product fields.

Used by product and AI flows so the app shows fresh rating data.

### `server/utils/email.js`

Contains:

- `sendEmail()`
- `orderConfirmationEmail()`
- `passwordResetEmail()`
- `welcomeEmail()`

Important behavior:

- If SMTP credentials are missing, it prints a mock email to console instead of failing

This is very useful during local development.

## 12. Seed Script

### `server/seed.js`

This script resets the database and inserts sample data:

- admin user
- normal user
- categories
- perfumes
- coupons

Use it to quickly bootstrap the project for testing and demo.

## 13. End-to-End Feature Flows

### A. Login Flow

1. User opens login page.
2. `Login` component sends credentials using `loginUser()`.
3. Backend `authRoutes` sends request to `login`.
4. `login` verifies email, password, and blocked status.
5. Backend returns token and user object.
6. `AuthContext.login()` stores token and user in local storage and state.
7. Protected pages become accessible.

### B. Product Browsing Flow

1. User opens `/products`.
2. `Products.jsx` builds filters.
3. `getProducts()` hits `/api/products`.
4. Backend filters data with Mongo query.
5. Products return to frontend.
6. `ProductCard` renders reusable product previews.

### C. Order Placement Flow

1. User adds items to cart using `CartContext`.
2. Cart persists in local storage.
3. User checks out and submits address/payment.
4. Frontend sends order payload.
5. Backend validates stock and recalculates pricing.
6. Order is created and stock is reduced.
7. Confirmation email is sent.
8. Frontend clears cart and shows orders page.

### D. AI Recommendation Flow

1. User fills AI preference form.
2. Frontend sends preferences to backend.
3. Backend fetches real in-stock products.
4. Gemini chooses best matching products from actual catalog.
5. If AI fails, backend uses fallback ranking logic.
6. Frontend renders product cards with AI reasons.

### E. Chatbot Flow

1. Signed-in user opens Kira widget.
2. User sends message.
3. Frontend sends message and conversation history.
4. Backend calls Gemini chat model.
5. Reply returns to frontend and is appended to the conversation.

### F. Admin Product Management Flow

1. Admin opens `/admin/products`.
2. Product list loads from `getProducts({ limit: 100 })`.
3. Admin can upload image to Cloudinary first.
4. Uploaded image URL is inserted into form state.
5. Admin creates or updates product.
6. Product changes are saved in MongoDB.

## 14. Important Design Decisions

- Axios interceptor centralizes auth token handling.
- Context API keeps auth, cart, and theme globally accessible.
- Backend recalculates prices and stock checks so users cannot trust frontend totals.
- Review ratings are recalculated from actual reviews.
- AI recommendations are restricted to real catalog items.
- Mock email fallback makes local development easier.

## 15. Files You Should Read First

If you want to understand the project quickly, read in this order:

1. `client/src/App.jsx`
2. `client/src/api/index.js`
3. `client/src/context/AuthContext.jsx`
4. `client/src/context/CartContext.jsx`
5. `client/src/pages/Products.jsx`
6. `client/src/pages/ProductDetail.jsx`
7. `client/src/pages/Checkout.jsx`
8. `client/src/pages/Admin.jsx`
9. `server/server.js`
10. `server/routes/*.js`
11. `server/controllers/authController.js`
12. `server/controllers/productController.js`
13. `server/controllers/orderController.js`
14. `server/controllers/aiController.js`
15. `server/models/*.js`

## 16. Short Summary

Scentify is structured well for a student full-stack project:

- React handles the user interface and local state
- Axios connects the UI to backend APIs
- Express organizes business logic by feature
- Mongoose defines the data layer
- JWT secures protected actions
- AI features are layered cleanly through dedicated services

If you study the files in the order listed above, the full codebase becomes much easier to understand.
