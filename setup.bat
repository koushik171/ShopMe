@echo off
echo ========================================
echo    ShopKart E-commerce Setup Script
echo ========================================
echo.

echo [1/4] Cleaning old dependencies...
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json

echo [2/4] Installing fresh dependencies...
npm install

echo [3/4] Clearing npm cache...
npm cache clean --force

echo [4/4] Starting the application...
echo.
echo ✅ Setup complete! Starting ShopKart...
echo 🌐 Your app will open at: http://localhost:3000
echo.
npm start

pause