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
                const userWithProfile = await getUserWithProfile(session.user);
                setUser(userWithProfile);
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (session?.user) {
                    const userWithProfile = await getUserWithProfile(session.user);
                    setUser(userWithProfile);
                } else {
                    setUser(null);
                }
                setLoading(false);
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    const getUserWithProfile = async (authUser) => {
        try {
            const { data: profile } = await supabase
                .from('profiles')
                .select('name, phone, address')
                .eq('id', authUser.id)
                .single();
            
            return {
                ...authUser,
                name: profile?.name || authUser.user_metadata?.name || authUser.email,
                phone: profile?.phone || authUser.user_metadata?.phone,
                address: profile?.address || authUser.user_metadata?.address
            };
        } catch (error) {
            return {
                ...authUser,
                name: authUser.user_metadata?.name || authUser.email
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
                        name: userData.name,
                        phone: userData.phone,
                        address: userData.address
                    }
                }
            });

            if (error) {
                setLoading(false);
                console.error('Registration error:', error);
                return { success: false, message: error.message || 'Registration failed' };
            }

            // Insert additional user data into profiles table
            if (data.user) {
                const { error: profileError } = await supabase
                    .from('profiles')
                    .insert([
                        {
                            id: data.user.id,
                            name: userData.name,
                            phone: userData.phone,
                            address: userData.address,
                            email: userData.email
                        }
                    ]);

                if (profileError) {
                    console.error('Profile creation error:', profileError);
                }
            }

            setLoading(false);
            return { success: true };
        } catch (error) {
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