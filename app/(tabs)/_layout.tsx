import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../../src/store/CartContext';

const PRIMARY = '#d4547a';
const INACTIVE = '#b0b0b0';

export default function TabsLayout() {
    const insets = useSafeAreaInsets();

    // Read cart count at layout level — safe, no hooks inside render callbacks
    const { cartItems } = useCart();
    const cartCount = cartItems.reduce((n, i) => n + i.quantity, 0);

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: PRIMARY,
                tabBarInactiveTintColor: INACTIVE,
                tabBarStyle: {
                    position: 'absolute',
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderTopLeftRadius: 24,
                    borderTopRightRadius: 24,
                    borderTopWidth: 0,
                    elevation: 20,
                    shadowColor: '#C06080',
                    shadowOffset: { width: 0, height: -4 },
                    shadowOpacity: 0.15,
                    shadowRadius: 16,
                    height: 68 + insets.bottom,
                    paddingBottom: insets.bottom + 8,
                    paddingTop: 10,
                    paddingHorizontal: 8,
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '600',
                },
            }}
        >
            {/* Home */}
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ focused }) =>
                        focused ? (
                            <View style={styles.activeWrapper}>
                                <Image
                                    source={require('../../assets/images/icon.png')}
                                    style={styles.appIcon}
                                    resizeMode="contain"
                                />
                            </View>
                        ) : (
                            <Ionicons name="home-outline" size={24} color={INACTIVE} />
                        ),
                }}
            />

            {/* Categories */}
            <Tabs.Screen
                name="categories"
                options={{
                    title: 'Category',
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'grid' : 'grid-outline'} size={size} color={color} />
                    ),
                }}
            />

            {/* Messages */}
            <Tabs.Screen
                name="messages"
                options={{
                    title: 'Message',
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline'}
                            size={size}
                            color={color}
                        />
                    ),
                }}
            />

            {/* Cart — badge driven by cartCount from context */}
            <Tabs.Screen
                name="cart"
                options={{
                    title: 'Cart',
                    // tabBarBadge renders natively, no hooks needed inside icon callback
                    tabBarBadge: cartCount > 0 ? (cartCount > 99 ? '99+' : cartCount) : undefined,
                    tabBarBadgeStyle: {
                        backgroundColor: PRIMARY,
                        color: '#fff',
                        fontSize: 10,
                        fontWeight: '800',
                        minWidth: 18,
                        height: 18,
                        lineHeight: 18,
                    },
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'cart' : 'cart-outline'} size={size} color={color} />
                    ),
                }}
            />

            {/* Account */}
            <Tabs.Screen
                name="account"
                options={{
                    title: 'Account',
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    activeWrapper: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: PRIMARY,
        justifyContent: 'center',
        alignItems: 'center',
    },
    appIcon: {
        width: 22,
        height: 22,
        tintColor: '#ffffff',
    },
});
