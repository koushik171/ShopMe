import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(async ({ data: { session } }) => {
            if (session?.user) {
                const userWithProfile = await getUserProfile(session.user);
                setUser(userWithProfile);
            }
            setLoading(false);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (session?.user) {
                    const userWithProfile = await getUserProfile(session.user);
                    setUser(userWithProfile);
                } else {
                    setUser(null);
                }
                setLoading(false);
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    const getUserProfile = async (authUser) => {
        try {
            const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', authUser.id)
                .single();
            
            return {
                ...authUser,
                name: profile?.name || authUser.email,
                phone: profile?.phone,
                address: profile?.address,
                role: profile?.role || 'customer'
            };
        } catch (error) {
            console.error('Error fetching profile:', error);
            return {
                ...authUser,
                name: authUser.email
            };
        }
    };

    const register = async (userData) => {
        try {
            setLoading(true);
            
            // Register with Supabase Auth
            const { data, error } = await supabase.auth.signUp({
                email: userData.email,
                password: userData.password,
                options: {
                    data: {
                        name: userData.name
                    }
                }
            });

            if (error) {
                setLoading(false);
                return { success: false, message: error.message };
            }

            // Create profile
            if (data.user) {
                const { error: profileError } = await supabase
                    .from('profiles')
                    .insert([{
                        id: data.user.id,
                        name: userData.name,
                        email: userData.email,
                        phone: userData.phone,
                        address: userData.address
                    }]);

                if (profileError) {
                    console.error('Profile creation error:', profileError);
                }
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
            
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) {
                setLoading(false);
                return { success: false, message: error.message };
            }

            setLoading(false);
            return { success: true };
        } catch (error) {
            console.error('Login error:', error);
            setLoading(false);
            return { success: false, message: 'Login failed' };
        }
    };

    const logout = async () => {
        const { error } = await supabase.auth.signOut();
        if (!error) {
            setUser(null);
        }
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