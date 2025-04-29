'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@/types';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string, metadata: any) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    signIn: async () => {},
    signUp: async () => {},
    signOut: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const fetchUserProfile = async (userId: string) => {
        try {
            const { data: profile, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) throw error;

            return profile;
        } catch (error) {
            console.error('Error fetching user profile:', error);
            return null;
        }
    };

    const updateUserWithProfile = async (currentUser: User) => {
        const profile = await fetchUserProfile(currentUser.id);
        if (profile) {
            const updatedUser = {
                ...currentUser,
                user_metadata: {
                    ...currentUser.user_metadata,
                    role: profile.role,
                    full_name: profile.full_name
                }
            };
            setUser(updatedUser as User);
            return updatedUser;
        }
        return currentUser;
    };

    useEffect(() => {
        // Verifică sesiunea curentă
        supabase.auth.getSession().then(async ({ data: { session } }) => {
            if (session?.user) {
                await updateUserWithProfile(session.user as User);
            }
            setLoading(false);
        });

        // Ascultă schimbările de autentificare
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log('Auth state changed:', event);
            
            if (event === 'SIGNED_IN' && session?.user) {
                const updatedUser = await updateUserWithProfile(session.user as User);
                router.push('/dashboard');
            } else if (event === 'SIGNED_OUT') {
                setUser(null);
                router.push('/auth/login');
            }
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, [router]);

    const signIn = async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;
        if (data.user) {
            await updateUserWithProfile(data.user as User);
        }
    };

    const signUp = async (email: string, password: string, metadata: any) => {
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    ...metadata,
                    role: metadata.role || 'client', // Default role is client
                },
            },
        });

        if (error) throw error;
    };

    const signOut = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        setUser(null);
        router.push('/auth/login');
    };

    const value = {
        user,
        loading,
        signIn,
        signUp,
        signOut,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}; 