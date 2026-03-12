# 🛒 ShopKart E-commerce Website

A complete e-commerce website built with React, featuring user authentication, shopping cart, and permanent data storage.

## ✨ Features

- 🔐 **User Authentication** - Register, Login, Logout
- 🛒 **Shopping Cart** - Add, Remove, Update quantities
- 💾 **Permanent Storage** - Data persists across sessions
- 📱 **Responsive Design** - Works on all devices
- 🎨 **Professional UI** - Bootstrap-based design
- 🔔 **Toast Notifications** - User feedback for actions

## 🚀 Quick Start

### Option 1: Automatic Setup (Recommended)
```bash
# Double-click setup.bat file
# OR run in terminal:
setup.bat
```

### Option 2: Manual Setup
```bash
# Install dependencies
npm install

# Start development server
npm start
```

## 🌐 Deployment

### For Production Build:
```bash
# Double-click deploy.bat file
# OR run in terminal:
deploy.bat
```

### Deploy to Hosting Services:

#### Netlify (Easiest):
1. Run `deploy.bat`
2. Go to [netlify.com](https://netlify.com)
3. Drag & drop the `build` folder

#### Vercel:
1. Push code to GitHub
2. Connect GitHub repo to Vercel
3. Auto-deploys on every push

#### Firebase:
```bash
npm install -g firebase-tools
firebase login
firebase init
firebase deploy
```

## 📁 Project Structure

```
e_commerce_web/
├── src/
│   ├── Components/          # Reusable components
│   ├── Pages/              # Page components
│   ├── context/            # State management
│   └── lib/                # Utilities
├── public/                 # Static files
├── setup.bat              # Setup script
├── deploy.bat             # Deployment script
└── package.json           # Dependencies
```

## 🔧 Troubleshooting

### Common Issues:

1. **"Module not found" errors:**
   ```bash
   # Run setup script
   setup.bat
   ```

2. **Port 3000 already in use:**
   ```bash
   # Kill existing process
   npx kill-port 3000
   npm start
   ```

3. **Build fails:**
   ```bash
   # Clear cache and reinstall
   npm cache clean --force
   rm -rf node_modules package-lock.json
   npm install
   ```

## 💾 Data Storage

- **Development**: localStorage (permanent across browser sessions)
- **Production**: Can be upgraded to Supabase/Firebase
- **User Data**: Automatically saved and restored

## 🛠 Tech Stack

- **Frontend**: React 18, Bootstrap 5
- **Routing**: React Router v6
- **State**: React Context API
- **Notifications**: React Hot Toast
- **Storage**: localStorage (upgradeable)

## 📱 Pages

- **Home** - Product showcase with categories
- **Products** - Product listing page
- **Cart** - Shopping cart management
- **Login/Register** - User authentication

## 🔐 Authentication

- Register new accounts
- Login with email/password
- Persistent login sessions
- Secure logout

## 🛒 Shopping Features

- Browse products by category
- Add items to cart
- Update quantities
- Remove items
- Order summary
- Checkout process

## 📞 Support

If you encounter any issues:
1. Run `setup.bat` first
2. Check the troubleshooting section
3. Ensure Node.js is installed (v16+)

## 🚀 Going Live

Your app will be accessible 24/7 once deployed to:
- **Netlify** (Free tier available)
- **Vercel** (Free tier available)
- **Firebase** (Free tier available)

---

**Made with ❤️ for permanent, reliable e-commerce**