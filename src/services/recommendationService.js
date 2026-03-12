import { supabase } from '../lib/supabase';

// ============================================
// AI RECOMMENDATION SERVICE
// ============================================

export const RecommendationService = {
    
    // Track user activity
    async trackActivity(userId, productId, activityType, duration = 0) {
        const { error } = await supabase.rpc('track_user_activity', {
            p_user_id: userId,
            p_product_id: productId,
            p_activity_type: activityType,
            p_duration: duration
        });
        
        if (error) throw error;
    },

    // Generate recommendations
    async generateRecommendations(userId) {
        const { error } = await supabase.rpc('generate_recommendations', {
            p_user_id: userId
        });
        
        if (error) throw error;
    },

    // Get user recommendations
    async getUserRecommendations(userId) {
        const { data, error } = await supabase
            .from('product_recommendations')
            .select(`
                *,
                products (
                    *,
                    product_variants (
                        *,
                        inventory (*)
                    )
                )
            `)
            .eq('user_id', userId)
            .order('score', { ascending: false })
            .limit(10);
        
        if (error) throw error;
        return data;
    },

    // Get collaborative filtering recommendations
    async getCollaborativeRecommendations(productId) {
        const { data, error } = await supabase
            .from('user_activity')
            .select('product_id')
            .eq('activity_type', 'purchase')
            .limit(20);
        
        if (error) throw error;
        
        // Simple collaborative filtering
        const productCounts = {};
        data.forEach(item => {
            productCounts[item.product_id] = (productCounts[item.product_id] || 0) + 1;
        });
        
        return Object.entries(productCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([id]) => id);
    },

    // Get trending products
    async getTrendingProducts(limit = 10) {
        const { data, error } = await supabase
            .from('user_activity')
            .select('product_id, products(*)')
            .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
            .order('created_at', { ascending: false })
            .limit(limit);
        
        if (error) throw error;
        return data;
    }
};

export default RecommendationService;
