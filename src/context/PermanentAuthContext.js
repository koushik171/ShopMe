import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Permanent storage using localStorage with database-like structure
class PermanentStorage {
    static getUsers() {
        return JSON.parse(localStorage.getItem('supabase_users') || '[]');
    }
    
    static saveUsers(users) {
        localStorage.setItem('supabase_users', JSON.stringify(users));
    }
    
    static getCurrentUser() {
        return JSON.parse(localStorage.getItem('supabase_current_user') || 'null');
    }
    
    static setCurrentUser(user) {
        if (user) {
            localStorage.setItem('supabase_current_user', JSON.stringify(user));
        } else {
            localStorage.removeItem('supabase_current_user');
        }
    }
    
    static generateId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Initialize with test user if no users exist
        const users = PermanentStorage.getUsers();
        if (users.length === 0) {
            const testUser = {
                id: 'user_test_123',
                email: 'test@test.com',
                name: 'Test User',
                phone: '9876543210',
                address: 'Test Address, Test City',
                password: 'test123',
                created_at: new Date().toISOString(),
                email_confirmed_at: new Date().toISOString()
            };
            PermanentStorage.saveUsers([testUser]);
            console.log('✅ Added default test user: test@test.com / test123');
        }
        
        // Load user on app start
        const savedUser = PermanentStorage.getCurrentUser();
        if (savedUser) {
            console.log('✅ Loading saved user:', savedUser.email);
            setUser(savedUser);
        }
    }, []);

    const register = async (userData) => {
        try {
            setLoading(true);
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const users = PermanentStorage.getUsers();
            
            // Check if user exists
            const existingUser = users.find(u => u.email === userData.email);
            if (existingUser) {
                setLoading(false);
                return { success: false, message: 'User with this email already exists' };
            }
            
            // Create new user (simulating Supabase structure)
            const newUser = {
                id: PermanentStorage.generateId(),
                email: userData.email,
                name: userData.name,
                phone: userData.phone,
                address: userData.address,
                password: userData.password, // In real Supabase, this is hashed
                created_at: new Date().toISOString(),
                email_confirmed_at: new Date().toISOString() // Auto-confirm for demo
            };
            
            // Save to users table
            users.push(newUser);
            PermanentStorage.saveUsers(users);
            
            // Auto-login after registration
            const userSession = {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name,
                phone: newUser.phone,
                address: newUser.address
            };
            
            setUser(userSession);
            PermanentStorage.setCurrentUser(userSession);
            
            console.log('✅ User registered and logged in:', userSession.email);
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
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const users = PermanentStorage.getUsers();
            const foundUser = users.find(u => u.email === email && u.password === password);
            
            if (foundUser) {
                const userSession = {
                    id: foundUser.id,
                    email: foundUser.email,
                    name: foundUser.name,
                    phone: foundUser.phone,
                    address: foundUser.address
                };
                
                setUser(userSession);
                PermanentStorage.setCurrentUser(userSession);
                
                console.log('✅ User logged in:', userSession.email);
                setLoading(false);
                return { success: true };
            } else {
                setLoading(false);
                return { success: false, message: 'Invalid email or password' };
            }
            
        } catch (error) {
            console.error('Login error:', error);
            setLoading(false);
            return { success: false, message: 'Login failed' };
        }
    };

    const logout = () => {
        console.log('🚪 User logged out');
        setUser(null);
        PermanentStorage.setCurrentUser(null);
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