import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './RealSupabaseContext';
import InventoryService from '../services/inventoryService';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const { user } = useAuth();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(false);

    // Load cart when user logs in
    useEffect(() => {
        if (user) {
            loadCart();
        } else {
            setCartItems([]);
        }
    }, [user]);

    const loadCart = async () => {
        if (!user) return;
        
        try {
            setLoading(true);
            const cart = await InventoryService.getUserCart(user.id);
            setCartItems(cart);
        } catch (error) {
            console.error('Error loading cart:', error);
            toast.error('Failed to load cart');
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async (product) => {
        if (!user) {
            toast.error('Please login to add items to cart');
            return;
        }

        try {
            setLoading(true);
            
            // Reserve stock
            const result = await InventoryService.reserveStock(
                product.variantId,
                product.quantity || 1,
                user.id
            );

            if (result.success) {
                await loadCart();
                toast.success('Added to cart!');
            } else {
                toast.error(result.message || 'Failed to add to cart');
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            toast.error(error.message || 'Failed to add to cart');
        } finally {
            setLoading(false);
        }
    };

    const removeFromCart = async (cartItemId) => {
        try {
            setLoading(true);
            
            const result = await InventoryService.releaseStock(cartItemId);
            
            if (result.success) {
                await loadCart();
                toast.success('Removed from cart');
            }
        } catch (error) {
            console.error('Error removing from cart:', error);
            toast.error('Failed to remove item');
        } finally {
            setLoading(false);
        }
    };

    const updateQuantity = async (cartItemId, newQuantity, variantId) => {
        if (newQuantity <= 0) {
            await removeFromCart(cartItemId);
            return;
        }

        try {
            setLoading(true);
            
            await InventoryService.updateCartQuantity(cartItemId, newQuantity, variantId);
            await loadCart();
        } catch (error) {
            console.error('Error updating quantity:', error);
            toast.error(error.message || 'Failed to update quantity');
        } finally {
            setLoading(false);
        }
    };

    const getTotalPrice = () => {
        return cartItems.reduce((total, item) => {
            const price = item.product_variants?.price || 0;
            return total + (price * item.quantity);
        }, 0);
    };

    const getTotalItems = () => {
        return cartItems.reduce((total, item) => total + item.quantity, 0);
    };

    const checkout = async (shippingAddress, paymentMethod) => {
        if (!user) {
            toast.error('Please login to checkout');
            return null;
        }

        try {
            setLoading(true);
            
            const order = await InventoryService.createOrder(user.id, {
                totalAmount: getTotalPrice(),
                shippingAddress,
                paymentMethod
            });

            toast.success('Order placed successfully!');
            await loadCart(); // Cart will be empty after purchase
            
            return order;
        } catch (error) {
            console.error('Error during checkout:', error);
            toast.error('Checkout failed');
            return null;
        } finally {
            setLoading(false);
        }
    };

    const value = {
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        getTotalPrice,
        getTotalItems,
        checkout,
        loading
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};