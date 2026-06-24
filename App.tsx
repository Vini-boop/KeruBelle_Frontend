import React from 'react';
import { AuthProvider } from './src/store/AuthContext';
import { CartProvider } from './src/store/CartContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <AppNavigator />
            </CartProvider>
        </AuthProvider>
    );
}
