import { supabase } from '../lib/supabase';

// ============================================
// CART RECOVERY SERVICE
// ============================================

export const CartRecoveryService = {
    
    // Create abandoned cart record
    async createAbandonedCart(userId) {
        const { data, error } = await supabase.rpc('create_abandoned_cart', {
            p_user_id: userId
        });
        
        if (error) throw error;
        return data; // Returns recovery code
    },

    // Get abandoned carts (Admin)
    async getAbandonedCarts(limit = 50) {
        const { data, error } = await supabase
            .from('abandoned_carts')
            .select(`
                *,
                profiles (name, email)
            `)
            .eq('recovered', false)
            .order('abandoned_at', { ascending: false })
            .limit(limit);
        
        if (error) throw error;
        return data;
    },

    // Get user's abandoned carts
    async getUserAbandonedCarts(userId) {
        const { data, error } = await supabase
            .from('abandoned_carts')
            .select('*')
            .eq('user_id', userId)
            .order('abandoned_at', { ascending: false });
        
        if (error) throw error;
        return data;
    },

    // Mark cart as recovered
    async markAsRecovered(recoveryCode) {
        const { data, error } = await supabase
            .from('abandoned_carts')
            .update({
                recovered: true,
                recovered_at: new Date().toISOString()
            })
            .eq('recovery_code', recoveryCode)
            .select()
            .single();
        
        if (error) throw error;
        return data;
    },

    // Apply recovery discount
    async applyRecoveryDiscount(recoveryCode) {
        const { data, error } = await supabase
            .from('abandoned_carts')
            .select('discount_percentage, user_id')
            .eq('recovery_code', recoveryCode)
            .eq('recovered', false)
            .single();
        
        if (error) throw error;
        return data;
    },

    // Mark email as sent
    async markEmailSent(cartId) {
        const { error } = await supabase
            .from('abandoned_carts')
            .update({ recovery_email_sent: true })
            .eq('id', cartId);
        
        if (error) throw error;
    },

    // Get recovery statistics
    async getRecoveryStats() {
        const { data: total } = await supabase
            .from('abandoned_carts')
            .select('id', { count: 'exact' });
        
        const { data: recovered } = await supabase
            .from('abandoned_carts')
            .select('id', { count: 'exact' })
            .eq('recovered', true);
        
        const { data: totalValue } = await supabase
            .from('abandoned_carts')
            .select('cart_value');
        
        const { data: recoveredValue } = await supabase
            .from('abandoned_carts')
            .select('cart_value')
            .eq('recovered', true);
        
        return {
            totalCarts: total?.length || 0,
            recoveredCarts: recovered?.length || 0,
            recoveryRate: total?.length ? ((recovered?.length || 0) / total.length * 100).toFixed(2) : 0,
            totalValue: totalValue?.reduce((sum, item) => sum + parseFloat(item.cart_value), 0) || 0,
            recoveredValue: recoveredValue?.reduce((sum, item) => sum + parseFloat(item.cart_value), 0) || 0
        };
    }
};

export default CartRecoveryService;
