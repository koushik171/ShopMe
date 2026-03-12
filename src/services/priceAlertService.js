import { supabase } from '../lib/supabase';

// ============================================
// PRICE ALERT SERVICE
// ============================================

export const PriceAlertService = {
    
    // Create price alert
    async createPriceAlert(userId, productId, variantId, targetPrice, currentPrice) {
        const { data, error } = await supabase
            .from('price_alerts')
            .insert([{
                user_id: userId,
                product_id: productId,
                variant_id: variantId,
                target_price: targetPrice,
                current_price: currentPrice
            }])
            .select()
            .single();
        
        if (error) throw error;
        return data;
    },

    // Get user price alerts
    async getUserAlerts(userId) {
        const { data, error } = await supabase
            .from('price_alerts')
            .select(`
                *,
                products (name, brand, images),
                product_variants (variant_name, price, color, storage)
            `)
            .eq('user_id', userId)
            .eq('is_active', true)
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        return data;
    },

    // Delete price alert
    async deleteAlert(alertId) {
        const { error } = await supabase
            .from('price_alerts')
            .delete()
            .eq('id', alertId);
        
        if (error) throw error;
    },

    // Get price history
    async getPriceHistory(variantId, days = 30) {
        const { data, error } = await supabase
            .from('price_history')
            .select('*')
            .eq('variant_id', variantId)
            .gte('recorded_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString())
            .order('recorded_at', { ascending: true });
        
        if (error) throw error;
        return data;
    },

    // Check if user has alert for product
    async hasAlert(userId, variantId) {
        const { data, error } = await supabase
            .from('price_alerts')
            .select('id')
            .eq('user_id', userId)
            .eq('variant_id', variantId)
            .eq('is_active', true)
            .single();
        
        return !error && data;
    },

    // Record price change
    async recordPriceChange(variantId, newPrice) {
        const { error } = await supabase
            .from('price_history')
            .insert([{
                variant_id: variantId,
                price: newPrice
            }]);
        
        if (error) throw error;
    }
};

export default PriceAlertService;
