import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/RealSupabaseContext';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Cart = () => {
    const { cartItems, updateQuantity, removeFromCart, getTotalPrice, getTotalItems } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleCheckout = () => {
        if (!user) {
            toast.error('Please login to checkout');
            navigate('/login');
            return;
        }
        toast.success('Proceeding to checkout...');
    };

    if (cartItems.length === 0) {
        return (
            <div className="container py-5">
                <div className="row justify-content-center">
                    <div className="col-md-6 text-center">
                        <div className="mb-4">
                            <div className="display-1 text-muted mb-3">🛒</div>
                            <h2 className="mb-3">Your Cart is Empty</h2>
                            <p className="text-muted mb-4">Looks like you haven't added any items to your cart yet.</p>
                            <Link to="/" className="btn btn-primary btn-lg">
                                Continue Shopping
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container py-4">
            <div className="row">
                <div className="col-lg-8">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2>Shopping Cart</h2>
                        <span className="badge bg-primary fs-6">{getTotalItems()} items</span>
                    </div>
                    
                    {cartItems.map(item => (
                        <div key={item.id} className="card mb-3">
                            <div className="card-body">
                                <div className="row align-items-center">
                                    <div className="col-md-2">
                                        <img 
                                            src={item.image} 
                                            alt={item.name} 
                                            className="img-fluid rounded"
                                            style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                                        />
                                    </div>
                                    <div className="col-md-4">
                                        <h6 className="mb-1">{item.name}</h6>
                                        <p className="text-muted mb-0">In Stock</p>
                                    </div>
                                    <div className="col-md-2">
                                        <h6 className="text-primary mb-0">
                                            ₹{item.price.toLocaleString('en-IN')}
                                        </h6>
                                    </div>
                                    <div className="col-md-2">
                                        <div className="input-group input-group-sm">
                                            <button 
                                                className="btn btn-outline-secondary"
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                            >
                                                -
                                            </button>
                                            <input 
                                                type="text" 
                                                className="form-control text-center" 
                                                value={item.quantity}
                                                readOnly
                                            />
                                            <button 
                                                className="btn btn-outline-secondary"
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                    <div className="col-md-2 text-end">
                                        <button 
                                            className="btn btn-outline-danger btn-sm"
                                            onClick={() => removeFromCart(item.id)}
                                        >
                                            🗑️ Remove
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                
                <div className="col-lg-4">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="mb-0">Order Summary</h5>
                        </div>
                        <div className="card-body">
                            <div className="d-flex justify-content-between mb-2">
                                <span>Subtotal ({getTotalItems()} items)</span>
                                <span>₹{getTotalPrice().toLocaleString('en-IN')}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Shipping</span>
                                <span className="text-success">FREE</span>
                            </div>
                            <hr />
                            <div className="d-flex justify-content-between mb-3">
                                <strong>Total</strong>
                                <strong className="text-primary">₹{getTotalPrice().toLocaleString('en-IN')}</strong>
                            </div>
                            <button 
                                className="btn btn-primary w-100 btn-lg"
                                onClick={handleCheckout}
                            >
                                🛒 Proceed to Checkout
                            </button>
                            <div className="text-center mt-3">
                                <small className="text-muted">
                                    🔒 Secure checkout with 256-bit SSL encryption
                                </small>
                            </div>
                        </div>
                    </div>
                    
                    <div className="card mt-3">
                        <div className="card-body">
                            <h6>💳 We Accept</h6>
                            <div className="d-flex flex-wrap gap-3 mt-2">
                                <span className="badge bg-light text-dark px-3 py-2">💳 Visa</span>
                                <span className="badge bg-light text-dark px-3 py-2">💳 Mastercard</span>
                                <span className="badge bg-light text-dark px-3 py-2">📱 UPI</span>
                                <span className="badge bg-light text-dark px-3 py-2">💰 Paytm</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;