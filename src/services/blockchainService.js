import { supabase } from '../lib/supabase';

// ============================================
// BLOCKCHAIN VERIFICATION SERVICE
// ============================================

export const BlockchainService = {
    
    // Generate blockchain hash for order
    async generateOrderHash(orderId) {
        const { data, error } = await supabase.rpc('generate_blockchain_hash', {
            p_order_id: orderId
        });
        
        if (error) throw error;
        return data; // Returns blockchain hash
    },

    // Verify order by hash
    async verifyOrder(orderHash) {
        const { data, error } = await supabase
            .from('blockchain_orders')
            .select(`
                *,
                orders (
                    order_number,
                    total_amount,
                    status,
                    created_at,
                    profiles (name, email)
                )
            `)
            .eq('blockchain_hash', orderHash)
            .single();
        
        if (error) throw error;
        return data;
    },

    // Get order blockchain info
    async getOrderBlockchainInfo(orderId) {
        const { data, error } = await supabase
            .from('blockchain_orders')
            .select('*')
            .eq('order_id', orderId)
            .single();
        
        if (error) throw error;
        return data;
    },

    // Get all blockchain orders (Admin)
    async getAllBlockchainOrders(limit = 100) {
        const { data, error } = await supabase
            .from('blockchain_orders')
            .select(`
                *,
                orders (
                    order_number,
                    total_amount,
                    status,
                    created_at
                )
            `)
            .order('created_at', { ascending: false })
            .limit(limit);
        
        if (error) throw error;
        return data;
    },

    // Simulate blockchain verification (for demo)
    simulateBlockchainVerification(hash) {
        // Simulate blockchain network delay
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    verified: true,
                    network: 'Polygon Mumbai Testnet',
                    confirmations: Math.floor(Math.random() * 100) + 50,
                    gasUsed: '0.00' + Math.floor(Math.random() * 9) + ' MATIC',
                    timestamp: new Date().toISOString()
                });
            }, 1500);
        });
    },

    // Generate QR code data for verification
    generateVerificationQR(orderHash) {
        return `https://shopkart.com/verify/${orderHash}`;
    }
};

export default BlockchainService;
