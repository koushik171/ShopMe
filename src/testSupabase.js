import { supabase } from './lib/supabase';

// Test Supabase connection
export const testConnection = async () => {
    try {
        const { data, error } = await supabase.from('products').select('*').limit(1);
        if (error) {
            console.error('Supabase connection error:', error);
            return false;
        }
        console.log('Supabase connected successfully:', data);
        return true;
    } catch (err) {
        console.error('Connection test failed:', err);
        return false;
    }
};

// Call this in browser console: testConnection()
window.testConnection = testConnection;