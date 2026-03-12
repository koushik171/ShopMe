import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import './index.css';
import {BrowserRouter, Routes, Route, useLocation} from "react-router-dom";
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/RealSupabaseContext';
import { CartProvider } from './context/RealCartContext';
import Home from "./Pages/Home";
import Products from "./Pages/Products";
import Cart from "./Pages/Cart";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import ProductDetail from "./Pages/ProductDetail";
import AdminDashboard from "./Pages/AdminDashboard";
import Header from "./Components/Header";
import Footer from "./Components/Footer";
import CartRecoveryBanner from "./Components/CartRecovery";
import BlockchainVerify from "./Components/BlockchainVerify";



const AppContent = () => {
  const location = useLocation();
  const hideNavbar = ['/login', '/register'].includes(location.pathname);

  return (
    <>
      <Toaster position="top-right" />
      {!hideNavbar && <Header />}
      {!hideNavbar && <CartRecoveryBanner />}
      <main className={hideNavbar ? '' : 'min-h-calc-100vh-64px'} style={{minHeight: hideNavbar ? '100vh' : 'calc(100vh - 64px)'}}>
        <Routes>
          <Route path="/" element={<Home />}/>
          <Route path="/products" element={<Products />}/>
          <Route path="/product/:id" element={<ProductDetail />}/>
          <Route path="/cart" element={<Cart />}/>
          <Route path="/login" element={<Login />}/>
          <Route path="/register" element={<Register />}/>
          <Route path="/admin" element={<AdminDashboard />}/>
          <Route path="/verify" element={<BlockchainVerify />}/>
        </Routes>
      </main>
      {!hideNavbar && <Footer />}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;