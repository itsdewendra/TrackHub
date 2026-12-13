import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import authService, { User } from '../services/authService';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    error: string | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string) => Promise<void>;
    logout: () => void;
    clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [initialized, setInitialized] = useState(false);

    useEffect(() => {
        const loadUser = async () => {
            setLoading(true);
            try {
                const storedUser = authService.getStoredUser();
                const hasToken = authService.isLoggedIn();

                if (hasToken && storedUser) {
                    setUser(storedUser);
                    setIsAuthenticated(true);

                    try {
                        const currentUser = await authService.getCurrentUser();
                        if (currentUser) {
                            setUser(currentUser);
                        } else {
                            authService.logout();
                            setUser(null);
                            setIsAuthenticated(false);
                        }
                    } catch (serverErr) {
                        console.error('Server verification failed, using stored credentials', serverErr);
                    }
                } else {
                    authService.logout();
                    setUser(null);
                    setIsAuthenticated(false);
                }
            } catch {
                setError('Failed to load user data');
                authService.logout();
                setUser(null);
                setIsAuthenticated(false);
            } finally {
                setLoading(false);
                setInitialized(true);
            }
        };

        loadUser();
    }, []);

    const login = async (email: string, password: string) => {
        setLoading(true);
        setError(null);
        try {
            const response = await authService.login({ email, password });
            setUser(response.user);
            setIsAuthenticated(true);
        } catch (err: unknown) {
            setError((axios.isAxiosError(err) ? err.response?.data?.message : undefined) || 'Login failed');
            setIsAuthenticated(false);
        } finally {
            setLoading(false);
        }
    };

    const register = async (email: string, password: string) => {
        setLoading(true);
        setError(null);
        try {
            const response = await authService.register({ email, password });
            setUser(response.user);
            setIsAuthenticated(true);
        } catch (err: unknown) {
            setError((axios.isAxiosError(err) ? err.response?.data?.message : undefined) || 'Registration failed');
            setIsAuthenticated(false);
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        authService.logout();
        setUser(null);
        setIsAuthenticated(false);
    };

    const clearError = () => {
        setError(null);
    };

    if (!initialized) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-white dark:bg-black">
                <div className="relative">
                    <div className="w-12 h-12 rounded-full absolute border-4 border-solid border-black/10 dark:border-white/10"></div>
                    <div className="w-12 h-12 rounded-full animate-spin absolute border-4 border-solid border-purple-600 dark:border-purple-400 border-t-transparent"></div>
                </div>
            </div>
        );
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                error,
                isAuthenticated,
                login,
                register,
                logout,
                clearError,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
