import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Mock Supabase service that works like real Supabase
class MockSupabase {
    static getUsers() {
        return JSON.parse(localStorage.getItem('supabase_auth_users') || '[]');
    }
    
    static saveUsers(users) {
        localStorage.setItem('supabase_auth_users', JSON.stringify(users));
    }
    
    static getCurrentSession() {
        return JSON.parse(localStorage.getItem('supabase_session') || 'null');
    }
    
    static setSession(session) {
        if (session) {
            localStorage.setItem('supabase_session', JSON.stringify(session));
        } else {
            localStorage.removeItem('supabase_session');
        }
    }
    
    static generateUserId() {
        return 'auth_user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    // Simulate Supabase auth.signUp
    static async signUp(email, password, metadata) {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay
        
        const users = this.getUsers();
        const existingUser = users.find(u => u.email === email);
        
        if (existingUser) {
            return { 
                data: null, 
                error: { message: 'User already registered' } 
            };
        }
        
        const newUser = {
            id: this.generateUserId(),
            email: email,
            user_metadata: metadata,
            created_at: new Date().toISOString(),
            email_confirmed_at: new Date().toISOString(), // Auto-confirm for demo
            password: password // In real Supabase, this is hashed
        };
        
        users.push(newUser);
        this.saveUsers(users);
        
        return { 
            data: { user: newUser }, 
            error: null 
        };
    }
    
    // Simulate Supabase auth.signInWithPassword
    static async signInWithPassword(email, password) {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay
        
        const users = this.getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            const session = {
                user: user,
                access_token: 'mock_token_' + Date.now(),
                expires_at: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
            };
            
            this.setSession(session);
            return { data: session, error: null };
        } else {
            return { 
                data: null, 
                error: { message: 'Invalid login credentials' } 
            };
        }
    }
    
    // Simulate Supabase auth.signOut
    static async signOut() {
        this.setSession(null);
        return { error: null };
    }
    
    // Simulate Supabase auth.getSession
    static async getSession() {
        const session = this.getCurrentSession();
        return { data: { session }, error: null };
    }
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Initialize with test user
        const users = MockSupabase.getUsers();
        if (users.length === 0) {
            const testUser = {
                id: 'auth_user_test_123',
                email: 'test@test.com',
                password: 'test123',
                user_metadata: {
                    name: 'Test User',
                    phone: '9876543210',
                    address: 'Test Address, Test City'
                },
                created_at: new Date().toISOString(),
                email_confirmed_at: new Date().toISOString()
            };
            MockSupabase.saveUsers([testUser]);
            console.log('✅ Added test user: test@test.com / test123');
        }
        
        // Load existing session
        MockSupabase.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                const userWithProfile = {
                    ...session.user,
                    name: session.user.user_metadata?.name || session.user.email,
                    phone: session.user.user_metadata?.phone,
                    address: session.user.user_metadata?.address
                };
                setUser(userWithProfile);
                console.log('✅ Restored session for:', userWithProfile.email);
            }
            setLoading(false);
        });
    }, []);

    const register = async (userData) => {
        try {
            setLoading(true);
            
            const { data, error } = await MockSupabase.signUp(
                userData.email, 
                userData.password, 
                {
                    name: userData.name,
                    phone: userData.phone,
                    address: userData.address
                }
            );

            if (error) {
                setLoading(false);
                return { success: false, message: error.message };
            }

            // Auto-login after registration
            const loginResult = await MockSupabase.signInWithPassword(userData.email, userData.password);
            if (loginResult.data?.user) {
                const userWithProfile = {
                    ...loginResult.data.user,
                    name: userData.name,
                    phone: userData.phone,
                    address: userData.address
                };
                setUser(userWithProfile);
                console.log('✅ User registered and logged in:', userWithProfile.email);
            }

            setLoading(false);
            return { success: true };
        } catch (error) {
            console.error('Registration error:', error);
            setLoading(false);
            return { success: false, message: 'Registration failed' };
        }
    };

    const login = async (email, password) => {
        try {
            setLoading(true);
            
            const { data, error } = await MockSupabase.signInWithPassword(email, password);

            if (error) {
                setLoading(false);
                return { success: false, message: error.message };
            }

            const userWithProfile = {
                ...data.user,
                name: data.user.user_metadata?.name || data.user.email,
                phone: data.user.user_metadata?.phone,
                address: data.user.user_metadata?.address
            };
            
            setUser(userWithProfile);
            console.log('✅ User logged in:', userWithProfile.email);
            
            setLoading(false);
            return { success: true };
        } catch (error) {
            console.error('Login error:', error);
            setLoading(false);
            return { success: false, message: 'Login failed' };
        }
    };

    const logout = async () => {
        await MockSupabase.signOut();
        setUser(null);
        console.log('🚪 User logged out');
    };

    const value = {
        user,
        login,
        register,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};