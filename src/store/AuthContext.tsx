import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_KEY = 'kerubelle_user_session';

export type DbUser = {
    id: number;
    googleId: string | null;
    fullName: string;
    email: string;
    profilePicture: string | null;
};

type AuthContextType = {
    user: DbUser | null;
    loading: boolean;
    isSignedIn: boolean;
    sessionReady: boolean;
    login: (user: DbUser) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (user: DbUser) => Promise<void>;
    setLoading: (v: boolean) => void;
    onLoginCallback: React.MutableRefObject<((user: DbUser) => void) | null>;
    onLogoutCallback: React.MutableRefObject<(() => void) | null>;
};

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: false,
    isSignedIn: false,
    sessionReady: false,
    login: async () => { },
    logout: async () => { },
    updateUser: async () => { },
    setLoading: () => { },
    onLoginCallback: { current: null },
    onLogoutCallback: { current: null },
});

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<DbUser | null>(null);
    const [loading, setLoading] = useState(false);
    const [sessionReady, setSessionReady] = useState(false);

    // Callbacks so CartContext can react to auth events without circular deps.
    // These are populated by AppNavigator via useEffect — we queue any session
    // restore that fires before the callbacks are wired up.
    const onLoginCallback = useRef<((user: DbUser) => void) | null>(null);
    const onLogoutCallback = useRef<(() => void) | null>(null);
    const pendingSessionUser = useRef<DbUser | null>(null);

    // ── Bootstrap DB + restore session on app start ────────────
    useEffect(() => {
        async function init() {
            try {
                const stored = await AsyncStorage.getItem(SESSION_KEY);
                if (stored) {
                    const parsed: DbUser = JSON.parse(stored);
                    // Validate the parsed object has the required shape
                    if (parsed && typeof parsed.id === 'number' && typeof parsed.email === 'string') {
                        setUser(parsed);
                        if (onLoginCallback.current) {
                            onLoginCallback.current(parsed);
                        } else {
                            // Callback not wired yet — store for AppNavigator to pick up
                            pendingSessionUser.current = parsed;
                        }
                    } else {
                        // Corrupt session data — clear it
                        await AsyncStorage.removeItem(SESSION_KEY).catch(() => { });
                    }
                }
            } catch (e) {
                console.warn('Session restore failed, clearing stored session:', e);
                await AsyncStorage.removeItem(SESSION_KEY).catch(() => { });
            } finally {
                setSessionReady(true);
            }
        }
        init();
    }, []);

    // ── Flush any pending session restore once callback is wired ──
    // AppNavigator sets onLoginCallback in a useEffect; this lets us
    // call it even if the session was restored before that effect ran.
    const flushPendingSession = useCallback(() => {
        if (pendingSessionUser.current && onLoginCallback.current) {
            onLoginCallback.current(pendingSessionUser.current);
            pendingSessionUser.current = null;
        }
    }, []);

    // Watch for the callback being set and flush any queued session.
    // Runs only once after mount (the callback is wired by AppNavigator's
    // first useEffect, which always runs after AuthContext's init effect).
    useEffect(() => {
        flushPendingSession();
    }, [flushPendingSession]);

    const login = useCallback(async (userData: DbUser) => {
        setUser(userData);
        try {
            await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(userData));
        } catch (e) {
            console.warn('Failed to persist session:', e);
        }
        onLoginCallback.current?.(userData);
    }, []);

    const logout = useCallback(async () => {
        setUser(null);
        try {
            await AsyncStorage.removeItem(SESSION_KEY);
        } catch (e) {
            console.warn('Failed to clear session:', e);
        }
        onLogoutCallback.current?.();
    }, []);

    /** Update the in-memory user and refresh the persisted session (e.g. after profile edit) */
    const updateUser = useCallback(async (userData: DbUser) => {
        setUser(userData);
        try {
            await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(userData));
        } catch (e) {
            console.warn('Failed to update persisted session:', e);
        }
    }, []);

    const contextValue = useMemo(() => ({
        user, loading, isSignedIn: !!user,
        sessionReady, login, logout, updateUser, setLoading,
        onLoginCallback, onLogoutCallback,
    }), [user, loading, sessionReady, login, logout, updateUser]);

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}
