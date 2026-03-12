import { Link } from 'react-router-dom';
import { useAuth } from '../../context/RealSupabaseContext';
import { useCart } from '../../context/CartContext';

const Header = () => {
    const { user, logout } = useAuth();
    const { getTotalItems } = useCart();

    const handleLogout = () => {
        logout();
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary sticky-top">
            <div className="container">
                <Link className="navbar-brand fw-bold fs-3" to="/">
                    🛒 ShopKart
                </Link>
                
                <button 
                    className="navbar-toggler" 
                    type="button" 
                    data-bs-toggle="collapse" 
                    data-bs-target="#navbarNav"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>
                
                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav me-auto">
                        <li className="nav-item">
                            <Link className="nav-link" to="/">🏠 Home</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/products">📱 Products</Link>
                        </li>
                    </ul>
                    
                    <div className="d-flex align-items-center me-auto">
                        <Link className="nav-link position-relative px-3 text-white me-3" to="/cart">
                            🛒 Cart
                            {getTotalItems() > 0 && (
                                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                    {getTotalItems()}
                                </span>
                            )}
                        </Link>
                        
                        {user && (
                            <div className="dropdown">
                                <button 
                                    className="btn btn-outline-light dropdown-toggle px-3" 
                                    type="button" 
                                    data-bs-toggle="dropdown"
                                >
                                    👤 {user.name}
                                </button>
                                <ul className="dropdown-menu">
                                    <li>
                                        <Link className="dropdown-item" to="/profile">
                                            👤 My Profile
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/orders">
                                            📦 My Orders
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                        )}
                    </div>
                    
                    {user ? (
                        <button 
                            className="btn btn-danger px-4 fw-bold ms-auto" 
                            onClick={handleLogout}
                        >
                            🚪 Logout
                        </button>
                    ) : (
                        <Link className="btn btn-outline-light px-4 ms-auto" to="/login">
                            🔑 Login
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Header;