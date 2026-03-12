import { Link } from 'react-router-dom';
import { useAuth } from '../context/SupabaseAuthContext';
import { useCart } from '../context/CartContext';

const SimpleHeader = () => {
  const { user, logout } = useAuth();
  const { getTotalItems } = useCart();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <strong>ShopKart</strong>
        </Link>
        
        <div className="navbar-nav ms-auto d-flex flex-row">
          <Link className="nav-link me-3" to="/">Home</Link>
          <Link className="nav-link me-3" to="/products">Products</Link>
          <Link className="nav-link me-3" to="/cart">
            Cart ({getTotalItems()})
          </Link>
          
          {user ? (
            <div className="dropdown">
              <button className="btn btn-outline-light dropdown-toggle" type="button" data-bs-toggle="dropdown">
                {user.name || user.email}
              </button>
              <ul className="dropdown-menu">
                <li><Link className="dropdown-item" to="/profile">Profile</Link></li>
                <li><Link className="dropdown-item" to="/orders">Orders</Link></li>
                <li><hr className="dropdown-divider" /></li>
                <li><button className="dropdown-item" onClick={logout}>Logout</button></li>
              </ul>
            </div>
          ) : (
            <Link className="btn btn-outline-light" to="/login">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default SimpleHeader;