import { supabase } from '../lib/supabase';

// ============================================
// ANALYTICS SERVICE (ADMIN DASHBOARD)
// ============================================

export const AnalyticsService = {
    
    // Get daily analytics
    async getDailyAnalytics(days = 30) {
        const { data, error } = await supabase
            .from('sales_analytics')
            .select('*')
            .gte('date', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString())
            .order('date', { ascending: false });
        
        if (error) throw error;
        return data;
    },

    // Update today's analytics
    async updateDailyAnalytics() {
        const { error } = await supabase.rpc('update_daily_analytics');
        if (error) throw error;
    },

    // Get inventory heatmap data
    async getInventoryHeatmap() {
        const { data, error } = await supabase
            .from('inventory')
            .select(`
                *,
                product_variants (
                    *,
                    products (name, brand, category)
                )
            `)
            .order('available_stock', { ascending: true });
        
        if (error) throw error;
        
        return data.map(item => ({
            ...item,
            stockLevel: this.calculateStockLevel(item),
            salesVelocity: this.calculateSalesVelocity(item),
            daysUntilStockout: this.calculateDaysUntilStockout(item)
        }));
    },

    // Calculate stock level (for color coding)
    calculateStockLevel(inventory) {
        const { available_stock, low_stock_threshold } = inventory;
        
        if (available_stock === 0) return 'out-of-stock';
        if (available_stock <= low_stock_threshold) return 'critical';
        if (available_stock <= low_stock_threshold * 2) return 'low';
        if (available_stock <= low_stock_threshold * 5) return 'medium';
        return 'high';
    },

    // Calculate sales velocity (items per day)
    calculateSalesVelocity(inventory) {
        const { sold_stock } = inventory;
        const daysActive = 30; // Assume 30 days for demo
        return (sold_stock / daysActive).toFixed(2);
    },

    // Calculate days until stockout
    calculateDaysUntilStockout(inventory) {
        const velocity = this.calculateSalesVelocity(inventory);
        if (velocity === 0) return Infinity;
        return Math.floor(inventory.available_stock / velocity);
    },

    // Get real-time dashboard stats
    async getDashboardStats() {
        // Total revenue
        const { data: orders } = await supabase
            .from('orders')
            .select('total_amount, status');
        
        const totalRevenue = orders?.reduce((sum, o) => sum + parseFloat(o.total_amount), 0) || 0;
        const pendingOrders = orders?.filter(o => o.status === 'pending').length || 0;
        
        // Total products
        const { count: totalProducts } = await supabase
            .from('products')
            .select('*', { count: 'exact', head: true });
        
        // Low stock items
        const { data: inventory } = await supabase
            .from('inventory')
            .select('available_stock, low_stock_threshold');
        
        const lowStockItems = inventory?.filter(
            i => i.available_stock <= i.low_stock_threshold
        ).length || 0;
        
        // Total customers
        const { count: totalCustomers } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true });
        
        // Cart abandonment rate
        const { count: totalCarts } = await supabase
            .from('cart_items')
            .select('*', { count: 'exact', head: true });
        
        const { count: abandonedCarts } = await supabase
            .from('abandoned_carts')
            .select('*', { count: 'exact', head: true });
        
        const abandonmentRate = totalCarts ? ((abandonedCarts / totalCarts) * 100).toFixed(2) : 0;
        
        return {
            totalRevenue: totalRevenue.toFixed(2),
            totalOrders: orders?.length || 0,
            pendingOrders,
            totalProducts: totalProducts || 0,
            lowStockItems,
            totalCustomers: totalCustomers || 0,
            abandonmentRate
        };
    },

    // Get top selling products
    async getTopSellingProducts(limit = 10) {
        const { data, error } = await supabase
            .from('order_items')
            .select(`
                product_name,
                variant_name,
                quantity,
                total_price
            `);
        
        if (error) throw error;
        
        // Aggregate by product
        const productSales = {};
        data.forEach(item => {
            const key = item.product_name;
            if (!productSales[key]) {
                productSales[key] = {
                    name: item.product_name,
                    totalQuantity: 0,
                    totalRevenue: 0
                };
            }
            productSales[key].totalQuantity += item.quantity;
            productSales[key].totalRevenue += parseFloat(item.total_price);
        });
        
        return Object.values(productSales)
            .sort((a, b) => b.totalQuantity - a.totalQuantity)
            .slice(0, limit);
    },

    // Get revenue trend (last 7 days)
    async getRevenueTrend() {
        const { data, error } = await supabase
            .from('sales_analytics')
            .select('date, total_revenue')
            .gte('date', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
            .order('date', { ascending: true });
        
        if (error) throw error;
        return data;
    }
};

export default AnalyticsService;
