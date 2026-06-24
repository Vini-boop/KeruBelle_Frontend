import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../store/AuthContext';
import AuthNavigator from './AuthNavigator';
import TabNavigator from './TabNavigator';
import SplashScreen from '../screens/SplashScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';

export type RootStackParamList = {
    Splash: undefined;
    Auth: undefined;
    Main: undefined;
    ProductDetails: {
        product: { id: string; name: string; price: number; image: string; description?: string };
    };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
    const { user, loading } = useAuth();

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {loading ? (
                    // Auth check in progress — show splash indefinitely
                    <Stack.Screen name="Splash" component={SplashScreen} />
                ) : user ? (
                    // Authenticated
                    <>
                        <Stack.Screen name="Main" component={TabNavigator} />
                        <Stack.Screen
                            name="ProductDetails"
                            component={ProductDetailsScreen}
                            options={{ headerShown: true, title: 'Product Details' }}
                        />
                    </>
                ) : (
                    // Not authenticated — splash first, then login
                    <>
                        <Stack.Screen name="Splash" component={SplashScreen} />
                        <Stack.Screen name="Auth" component={AuthNavigator} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
