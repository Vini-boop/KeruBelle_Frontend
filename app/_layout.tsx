import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { CartProvider } from '../src/store/CartContext';
import { AuthProvider, useAuth } from '../src/store/AuthContext';
import { useCart } from '../src/store/CartContext';

SplashScreen.preventAutoHideAsync();

// Inner component so it can access both Auth and Cart contexts
function AppNavigator() {
    const { onLoginCallback, onLogoutCallback } = useAuth();
    const { syncCart, resetCart } = useCart();

    // Wire cart callbacks: sync on login, reset on logout.
    // We also flush any pending session restore that happened before this
    // effect ran (AuthContext queues it in pendingSessionUser).
    useEffect(() => {
        onLoginCallback.current = (user) => {
            syncCart(user.id);
        };
        onLogoutCallback.current = () => {
            resetCart();
        };
    }, [syncCart, resetCart]);

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="product-details" options={{ headerShown: false }} />
        </Stack>
    );
}

import { useFonts, GreatVibes_400Regular } from '@expo-google-fonts/great-vibes';

export default function RootLayout() {
    const [fontsLoaded] = useFonts({
        GreatVibes: GreatVibes_400Regular,
    });

    useEffect(() => {
        if (fontsLoaded) {
            SplashScreen.hideAsync();
        }
    }, [fontsLoaded]);

    if (!fontsLoaded) return null;

    return (
        <AuthProvider>
            <CartProvider>
                <AppNavigator />
            </CartProvider>
        </AuthProvider>
    );
}
