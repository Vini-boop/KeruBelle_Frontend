import { Stack, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useAuth } from '../../src/store/AuthContext';

export default function AuthLayout() {
    const router = useRouter();
    const { isSignedIn, sessionReady } = useAuth();
    // Guard: only redirect once per mount to avoid repeated replace calls
    const redirected = useRef(false);

    useEffect(() => {
        if (sessionReady && isSignedIn && !redirected.current) {
            redirected.current = true;
            router.replace('/(tabs)' as any);
        }
    }, [isSignedIn, sessionReady]);

    return (
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
            <Stack.Screen name="start" />
            <Stack.Screen name="login" />
            <Stack.Screen name="signup" />
            <Stack.Screen name="verify" />
        </Stack>
    );
}
