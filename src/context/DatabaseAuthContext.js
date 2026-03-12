import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const API_BASE = 'http://localhost:3001';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Load user from localStorage on app start
        try {
            const savedUser = localStorage.getItem('currentUser');
            if (savedUser) {
                const parsedUser = JSON.parse(savedUser);
                console.log('Loading saved user:', parsedUser);
                setUser(parsedUser);
            }
        } catch (error) {
            console.error('Error loading user from localStorage:', error);
            localStorage.removeItem('currentUser');
        }
    }, []);

    const register = async (userData) => {
        try {
            setLoading(true);
            
            // Check if user already exists
            const response = await fetch(`${API_BASE}/users?email=${userData.email}`);
            const existingUsers = await response.json();
            
            if (existingUsers.length > 0) {
                setLoading(false);
                return { success: false, message: 'User with this email already exists' };
            }
            
            // Create new user
            const newUser = {
                id: Date.now().toString(),
                name: userData.name,
                email: userData.email,
                phone: userData.phone,
                address: userData.address,
                password: userData.password,
                createdAt: new Date().toISOString()
            };
            
            const createResponse = await fetch(`${API_BASE}/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newUser)
            });
            
            if (createResponse.ok) {
                const userToStore = {
                    id: newUser.id,
                    name: newUser.name,
                    email: newUser.email,
                    phone: newUser.phone
                };
                
                setUser(userToStore);
                localStorage.setItem('currentUser', JSON.stringify(userToStore));
                
                setLoading(false);
                return { success: true };
            } else {
                setLoading(false);
                return { success: false, message: 'Registration failed' };
            }
        } catch (error) {
            console.error('Registration error:', error);
            setLoading(false);
            return { success: false, message: 'Registration failed. Please try again.' };
        }
    };

    const login = async (email, password) => {
        try {
            setLoading(true);
            
            const response = await fetch(`${API_BASE}/users?email=${email}&password=${password}`);
            const users = await response.json();
            
            if (users.length > 0) {
                const foundUser = users[0];
                const userToStore = {
                    id: foundUser.id,
                    name: foundUser.name,
                    email: foundUser.email,
                    phone: foundUser.phone
                };
                
                setUser(userToStore);
                localStorage.setItem('currentUser', JSON.stringify(userToStore));
                
                setLoading(false);
                return { success: true };
            } else {
                setLoading(false);
                return { success: false, message: 'Invalid email or password' };
            }
        } catch (error) {
            console.error('Login error:', error);
            setLoading(false);
            return { success: false, message: 'Login failed. Please try again.' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('currentUser');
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