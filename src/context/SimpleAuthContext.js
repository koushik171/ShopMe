import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Load user from localStorage on app start
        try {
            const savedUser = localStorage.getItem('user');
            if (savedUser) {
                const parsedUser = JSON.parse(savedUser);
                console.log('Loading saved user:', parsedUser);
                setUser(parsedUser);
            }
        } catch (error) {
            console.error('Error loading user from localStorage:', error);
            localStorage.removeItem('user');
        }
    }, []);

    const register = async (userData) => {
        try {
            setLoading(true);
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Basic validation
            if (!userData.name || !userData.email || !userData.password || !userData.phone || !userData.address) {
                setLoading(false);
                return { success: false, message: 'All fields are required' };
            }
            
            // Check if user already exists
            let existingUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
            
            // Add default test user if no users exist
            if (existingUsers.length === 0) {
                const testUser = {
                    id: 'test-user-1',
                    name: 'Test User',
                    email: 'test@test.com',
                    phone: '9876543210',
                    address: 'Test Address, Test City',
                    password: 'test123',
                    createdAt: new Date().toISOString()
                };
                existingUsers.push(testUser);
                localStorage.setItem('registeredUsers', JSON.stringify(existingUsers));
                console.log('Added default test user: test@test.com / test123');
            }
            
            const userExists = existingUsers.find(u => u.email === userData.email);
            
            if (userExists) {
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
                password: userData.password, // In real app, this would be hashed
                createdAt: new Date().toISOString()
            };
            
            // Save to registered users
            existingUsers.push(newUser);
            localStorage.setItem('registeredUsers', JSON.stringify(existingUsers));
            
            // Auto login after registration
            const userToStore = {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone
            };
            
            console.log('Registering and logging in user:', userToStore);
            setUser(userToStore);
            
            try {
                localStorage.setItem('user', JSON.stringify(userToStore));
                console.log('User registered and saved to localStorage');
            } catch (error) {
                console.error('Error saving registered user to localStorage:', error);
            }
            
            setLoading(false);
            return { success: true };
        } catch (error) {
            setLoading(false);
            return { success: false, message: 'Registration failed. Please try again.' };
        }
    };

    const login = async (email, password) => {
        try {
            setLoading(true);
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Get registered users
            let registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
            
            // Add default test user if no users exist
            if (registeredUsers.length === 0) {
                const testUser = {
                    id: 'test-user-1',
                    name: 'Test User',
                    email: 'test@test.com',
                    phone: '9876543210',
                    address: 'Test Address, Test City',
                    password: 'test123',
                    createdAt: new Date().toISOString()
                };
                registeredUsers.push(testUser);
                localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
                console.log('Added default test user for login: test@test.com / test123');
            }
            
            // Find user with matching credentials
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
                
                console.log('Logging in user:', userToStore);
                setUser(userToStore);
                
                try {
                    localStorage.setItem('user', JSON.stringify(userToStore));
                    console.log('User saved to localStorage');
                } catch (error) {
                    console.error('Error saving user to localStorage:', error);
                }
                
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

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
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