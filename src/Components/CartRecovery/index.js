import { useState, useEffect } from 'react';
import { useAuth } from '../../context/RealSupabaseContext';
import CartRecoveryService from '../../services/cartRecoveryService';
import { useNavigate } from 'react-router-dom';

const CartRecoveryBanner = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [abandonedCart, setAbandonedCart] = useState(null);
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (user) {
            checkAbandonedCart();
        }
    }, [user]);

    const checkAbandonedCart = async () => {
        try {
            const carts = await CartRecoveryService.getUserAbandonedCarts(user.id);
            const unrecovered = carts.find(c => !c.recovered);
            if (unrecovered) {
                setAbandonedCart(unrecovered);
                setShow(true);
            }
        } catch (error) {
            console.error('Error checking abandoned cart:', error);
        }
    };

    const handleRecoverCart = () => {
        navigate('/cart');
        setShow(false);
    };

    if (!show || !abandonedCart) return null;

    return (
        <div className="alert alert-warning alert-dismissible fade show m-3" role="alert">
            <div className="d-flex align-items-center justify-content-between">
                <div>
                    <i className="bi bi-cart-x me-2"></i>
                    <strong>You left {abandonedCart.items_count} items in your cart!</strong>
                    <span className="ms-2">
                        Get {abandonedCart.discount_percentage}% off with code: 
                        <code className="ms-1">{abandonedCart.recovery_code}</code>
                    </span>
                </div>
                <button 
                    className="btn btn-warning btn-sm"
                    onClick={handleRecoverCart}
                >
                    Complete Purchase
                </button>
            </div>
            <button 
                type="button" 
                className="btn-close" 
                onClick={() => setShow(false)}
            ></button>
        </div>
    );
};

export default CartRecoveryBanner;
