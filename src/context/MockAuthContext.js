import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
    }, []);

    const login = async (email, password) => {
        try {
            setLoading(true);
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Get registered users from localStorage
            const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
            
            // Find user with matching email and password
            const foundUser = registeredUsers.find(u => 
                u.email === email && u.password === password
            );
            
            if (foundUser) {
                const userToStore = {
                    id: foundUser.id,
                    name: foundUser.name,
                    email: foundUser.email,
                    phone: foundUser.phone
                };
                setUser(userToStore);
                localStorage.setItem('user', JSON.stringify(userToStore));
                setLoading(false);
                return { success: true };
            } else {
                setLoading(false);
                return { success: false, message: 'Invalid email or password' };
            }
        } catch (error) {
            setLoading(false);
            return { success: false, message: 'Login failed. Please try again.' };
        }
    };

    const register = async (userData) => {
        try {
            setLoading(true);
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Validate all required fields
            if (!userData.name || !userData.email || !userData.password || !userData.phone || !userData.address) {
                setLoading(false);
                return { success: false, message: 'All fields are required' };
            }
            
            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(userData.email)) {
                setLoading(false);
                return { success: false, message: 'Please enter a valid email address' };
            }
            
            // Validate password length
            if (userData.password.length < 6) {
                setLoading(false);
                return { success: false, message: 'Password must be at least 6 characters long' };
            }
            
            // Check if user already exists
            const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
            const existingUser = registeredUsers.find(u => u.email === userData.email);
            
            if (existingUser) {
                setLoading(false);
                return { success: false, message: 'User with this email already exists' };
            }
            
            // Create new user
            const newUser = {
                id: Date.now().toString(),
                name: userData.name,
                email: userData.email,
                password: userData.password, // In real app, this would be hashed
                phone: userData.phone,
                address: userData.address,
                createdAt: new Date().toISOString()
            };
            
            // Save to registered users
            registeredUsers.push(newUser);
            localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
            
            // Auto login after registration
            const userToStore = {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone
            };
            setUser(userToStore);
            localStorage.setItem('user', JSON.stringify(userToStore));
            
            setLoading(false);
            return { success: true };
        } catch (error) {
            setLoading(false);
            return { success: false, message: 'Registration failed. Please try again.' };
        }
    };

    const logout = () => {
        localStorage.removeItem('user');
        setUser(null);
    };

    const value = { user, login, register, logout, loading };

    // Debug function to see registered users (remove in production)
    window.getRegisteredUsers = () => {
        console.log('Registered Users:', JSON.parse(localStorage.getItem('registeredUsers') || '[]'));
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};