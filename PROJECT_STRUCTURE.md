# 🛒 ShopKart E-commerce Project Structure Guide

## 📁 **Root Directory Structure**

```
e_commerce_web/
├── src/                    # Main source code directory
├── public/                 # Static assets and HTML template
├── backend/               # Node.js backend server (optional)
├── package.json           # Project dependencies and scripts
├── setup.bat             # Automated setup script
├── deploy.bat            # Production build script
└── README.md             # Project documentation
```

---

## 📂 **src/ Directory - Main Application Code**

### **🧩 Components/ - Reusable UI Components**
```
src/Components/
├── Header/               # Navigation bar component
│   └── index.js         # Main navbar with cart, user menu, logout
├── Footer/              # Website footer component
│   └── index.js         # Footer with links and company info
├── CategoryFilter/      # Product category filtering
├── ProductCard/         # Individual product display card
├── SearchBar/           # Product search functionality
└── index.js            # Component exports
```
**Purpose**: Contains all reusable UI components that can be used across multiple pages.

### **📄 Pages/ - Main Application Pages**
```
src/Pages/
├── Home/               # Homepage with product showcase
│   └── index.js       # Hero banners, categories, featured products
├── Products/           # Product listing page
│   └── index.js       # All products with filters and search
├── ProductDetail/      # Individual product detail page
│   └── index.js       # Full-screen product view with image carousel
├── Cart/              # Shopping cart page
│   └── index.js       # Cart items, quantities, checkout
├── Login/             # User login page
│   └── index.js       # Login form with authentication
├── Register/          # User registration page
│   └── index.js       # Registration form with validation
└── index.js           # Page exports
```
**Purpose**: Contains all main application pages/routes that users can navigate to.

### **🔄 context/ - State Management**
```
src/context/
├── MockSupabaseContext.js    # Current: Database-style authentication
├── CartContext.js           # Shopping cart state management
├── SimpleAuthContext.js     # Simple localStorage authentication
├── SupabaseAuthContext.js   # Real Supabase authentication
├── PermanentAuthContext.js  # Enhanced localStorage auth
└── WishlistContext.js       # User wishlist functionality
```
**Purpose**: React Context providers for global state management (user auth, cart, wishlist).

### **🔧 lib/ - Utility Libraries**
```
src/lib/
└── supabase.js         # Supabase database configuration
```
**Purpose**: External service configurations and utility functions.

### **🌐 services/ - API Services**
```
src/services/
└── api.js              # API calls and data fetching functions
```
**Purpose**: Handles all external API calls and data operations.

---

## 📂 **public/ Directory - Static Assets**

```
public/
├── index.html          # Main HTML template
├── favicon.ico         # Website icon
├── manifest.json       # PWA configuration
└── robots.txt          # SEO crawler instructions
```
**Purpose**: Static files served directly by the web server.

---

## 📂 **backend/ Directory - Server Code (Optional)**

```
backend/
├── models/             # Database models
│   ├── User.js        # User data model
│   ├── Product.js     # Product data model
│   ├── Order.js       # Order data model
│   └── Category.js    # Category data model
├── routes/            # API endpoints
│   ├── auth.js        # Authentication routes
│   ├── products.js    # Product CRUD operations
│   └── orders.js      # Order management
├── middleware/        # Express middleware
├── server.js          # Main server file
└── package.json       # Backend dependencies
```
**Purpose**: Node.js/Express backend server with MongoDB (currently not active).

---

## 🔧 **Configuration Files**

### **📦 package.json**
```json
{
  "dependencies": {
    "react": "^18.2.0",           // Main React library
    "react-router-dom": "^6.8.1", // Navigation/routing
    "bootstrap": "^5.3.0",        // UI framework
    "react-hot-toast": "^2.4.1"   // Notifications
  }
}
```
**Purpose**: Defines project dependencies, scripts, and metadata.

### **⚙️ Setup Scripts**
- **setup.bat**: Installs dependencies and starts development server
- **deploy.bat**: Creates production build for deployment

---

## 🗄️ **Data Storage Architecture**

### **Current Storage: MockSupabaseContext**
```
localStorage Keys:
├── supabase_auth_users     # All registered users
├── supabase_session        # Current user session
└── cart_items             # Shopping cart data
```

### **Database Structure (Simulated)**
```javascript
// User Object
{
  id: "auth_user_123",
  email: "user@example.com",
  user_metadata: {
    name: "John Doe",
    phone: "9876543210",
    address: "123 Main St"
  }
}

// Product Object
{
  id: "1",
  name: "iPhone 15 Pro Max",
  price: 134900,
  images: ["url1", "url2", "url3"],
  colors: [{name: "Black", code: "#000"}],
  specifications: {...}
}
```

---

## 🚀 **Application Flow**

### **1. Authentication Flow**
```
Register → MockSupabaseContext → localStorage → Auto-login
Login → Validate credentials → Set session → Update UI
Logout → Clear session → Redirect to home
```

### **2. Shopping Flow**
```
Browse Products → Product Detail → Select Options → Add to Cart
Cart Management → Update Quantities → Checkout → Order Complete
```

### **3. Navigation Flow**
```
App.js → BrowserRouter → Routes → Page Components
Header → Navigation Links → Page Transitions
```

---

## 🎯 **Key Features by Directory**

### **Components/Header/**
- User authentication status
- Shopping cart counter
- Navigation menu
- Logout functionality

### **Pages/Home/**
- Hero banners with offers
- Product categories grid
- Featured products showcase
- Special offers section

### **Pages/ProductDetail/**
- Image carousel (4 images per product)
- Color and storage selection
- Dynamic pricing
- Detailed specifications
- Add to cart functionality

### **context/MockSupabaseContext/**
- User registration and login
- Session management
- Database-style data structure
- Persistent storage

### **context/CartContext/**
- Add/remove products
- Update quantities
- Calculate totals
- Persist cart data

---

## 📋 **For ChatGPT Understanding**

**This is a complete React e-commerce application with:**

1. **Frontend**: React 18 with Bootstrap 5 styling
2. **Routing**: React Router v6 for navigation
3. **State**: React Context API for global state
4. **Storage**: localStorage with database-like structure
5. **Authentication**: Mock Supabase-style user management
6. **Cart**: Full shopping cart functionality
7. **Products**: Detailed product pages with image galleries
8. **UI**: Professional e-commerce design like Amazon/Flipkart

**Current Status**: Fully functional e-commerce website with permanent data storage, user authentication, and complete shopping experience.