import { supabase } from '../lib/supabase';

// ============================================
// INVENTORY MANAGEMENT SERVICE
// ============================================

export const InventoryService = {
    
    // Get product with inventory
    async getProductWithInventory(productId) {
        const { data, error } = await supabase
            .from('products')
            .select(`
                *,
                product_variants (
                    *,
                    inventory (*)
                )
            `)
            .eq('id', productId)
            .single();
        
        if (error) throw error;
        return data;
    },

    // Get all products with inventory
    async getAllProductsWithInventory() {
        const { data, error } = await supabase
            .from('products')
            .select(`
                *,
                product_variants (
                    *,
                    inventory (*)
                )
            `)
            .eq('is_active', true);
        
        if (error) throw error;
        return data;
    },

    // Check stock availability
    async checkStockAvailability(variantId, quantity) {
        const { data, error } = await supabase
            .from('inventory')
            .select('available_stock')
            .eq('variant_id', variantId)
            .single();
        
        if (error) throw error;
        return data.available_stock >= quantity;
    },

    // Reserve stock (Add to cart)
    async reserveStock(variantId, quantity, userId) {
        const { data, error } = await supabase
            .rpc('reserve_stock', {
                p_variant_id: variantId,
                p_quantity: quantity,
                p_user_id: userId
            });
        
        if (error) throw error;
        return data;
    },

    // Release stock (Remove from cart)
    async releaseStock(cartItemId) {
        const { data, error } = await supabase
            .rpc('release_stock', {
                p_cart_item_id: cartItemId
            });
        
        if (error) throw error;
        return data;
    },

    // Complete purchase
    async completePurchase(userId, orderId) {
        const { data, error} = await supabase
            .rpc('complete_purchase', {
                p_user_id: userId,
                p_order_id: orderId
            });
        
        if (error) throw error;
        return data;
    },

    // Get user cart with inventory check
    async getUserCart(userId) {
        const { data, error } = await supabase
            .from('cart_items')
            .select(`
                *,
                product_variants (
                    *,
                    products (*),
                    inventory (*)
                )
            `)
            .eq('user_id', userId);
        
        if (error) throw error;
        return data;
    },

    // Update cart item quantity
    async updateCartQuantity(cartItemId, newQuantity, variantId) {
        // First check if stock is available
        const { data: inventory } = await supabase
            .from('inventory')
            .select('available_stock, reserved_stock')
            .eq('variant_id', variantId)
            .single();
        
        // Get current cart quantity
        const { data: cartItem } = await supabase
            .from('cart_items')
            .select('quantity')
            .eq('id', cartItemId)
            .single();
        
        const quantityDiff = newQuantity - cartItem.quantity;
        
        if (quantityDiff > 0) {
            // Increasing quantity - check if enough stock
            if (inventory.available_stock < quantityDiff) {
                throw new Error('Insufficient stock');
            }
            
            // Update inventory
            await supabase
                .from('inventory')
                .update({ 
                    reserved_stock: inventory.reserved_stock + quantityDiff 
                })
                .eq('variant_id', variantId);
        } else if (quantityDiff < 0) {
            // Decreasing quantity - release stock
            await supabase
                .from('inventory')
                .update({ 
                    reserved_stock: inventory.reserved_stock + quantityDiff 
                })
                .eq('variant_id', variantId);
        }
        
        // Update cart
        const { data, error } = await supabase
            .from('cart_items')
            .update({ 
                quantity: newQuantity,
                expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString()
            })
            .eq('id', cartItemId)
            .select();
        
        if (error) throw error;
        return data;
    },

    // Create order
    async createOrder(userId, orderData) {
        // Generate order number
        const orderNumber = 'ORD-' + Date.now();
        
        // Create order
        const { data: order, error: orderError } = await supabase
            .from('orders')
            .insert([{
                user_id: userId,
                order_number: orderNumber,
                total_amount: orderData.totalAmount,
                shipping_address: orderData.shippingAddress,
                payment_method: orderData.paymentMethod
            }])
            .select()
            .single();
        
        if (orderError) throw orderError;
        
        // Get cart items
        const cart = await this.getUserCart(userId);
        
        // Create order items
        const orderItems = cart.map(item => ({
            order_id: order.id,
            variant_id: item.variant_id,
            product_name: item.product_variants.products.name,
            variant_name: item.product_variants.variant_name,
            quantity: item.quantity,
            unit_price: item.product_variants.price,
            total_price: item.product_variants.price * item.quantity
        }));
        
        const { error: itemsError } = await supabase
            .from('order_items')
            .insert(orderItems);
        
        if (itemsError) throw itemsError;
        
        // Complete purchase (move reserved to sold)
        await this.completePurchase(userId, order.id);
        
        return order;
    },

    // Get inventory report (Admin)
    async getInventoryReport() {
        const { data, error } = await supabase
            .from('inventory')
            .select(`
                *,
                product_variants (
                    *,
                    products (name, brand)
                )
            `);
        
        if (error) throw error;
        
        return {
            totalProducts: data.length,
            totalStock: data.reduce((sum, item) => sum + item.total_stock, 0),
            totalReserved: data.reduce((sum, item) => sum + item.reserved_stock, 0),
            totalSold: data.reduce((sum, item) => sum + item.sold_stock, 0),
            totalAvailable: data.reduce((sum, item) => sum + item.available_stock, 0),
            lowStockItems: data.filter(item => 
                item.available_stock < item.low_stock_threshold
            ),
            outOfStock: data.filter(item => item.available_stock === 0),
            items: data
        };
    },

    // Restock inventory (Admin)
    async restockInventory(variantId, quantity, userId) {
        const { data: inventory } = await supabase
            .from('inventory')
            .select('*')
            .eq('variant_id', variantId)
            .single();
        
        const { data, error } = await supabase
            .from('inventory')
            .update({
                total_stock: inventory.total_stock + quantity,
                last_restocked_at: new Date().toISOString()
            })
            .eq('variant_id', variantId)
            .select();
        
        if (error) throw error;
        
        // Log transaction
        await supabase
            .from('inventory_transactions')
            .insert([{
                variant_id: variantId,
                transaction_type: 'restock',
                quantity: quantity,
                previous_stock: inventory.total_stock,
                new_stock: inventory.total_stock + quantity,
                created_by: userId
            }]);
        
        return data;
    },

    // Get inventory transactions (Admin)
    async getInventoryTransactions(variantId = null, limit = 50) {
        let query = supabase
            .from('inventory_transactions')
            .select(`
                *,
                product_variants (
                    variant_name,
                    products (name)
                )
            `)
            .order('created_at', { ascending: false })
            .limit(limit);
        
        if (variantId) {
            query = query.eq('variant_id', variantId);
        }
        
        const { data, error } = await query;
        
        if (error) throw error;
        return data;
    }
};

export default InventoryService;