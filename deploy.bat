@echo off
echo ========================================
echo    ShopKart Production Build
echo ========================================
echo.

echo [1/3] Installing dependencies...
npm install

echo [2/3] Building for production...
npm run build

echo [3/3] Build complete!
echo.
echo ✅ Production build created in 'build' folder
echo 📁 Ready for deployment to any hosting service
echo.
echo Deployment options:
echo - Netlify: Drag & drop 'build' folder
echo - Vercel: Connect GitHub repo
echo - Firebase: firebase deploy
echo.

pause