import React, { useState } from 'react';
import {
    View, FlatList, Text, StyleSheet,
    TouchableOpacity, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import CartItem from '../../src/components/CartItem';
import { useCart } from '../../src/store/CartContext';
import { useAuth } from '../../src/store/AuthContext';
import { createOrder } from '../../src/services/orderService';

const ROSE = '#d4547a';

export default function CartScreen() {
    const insets = useSafeAreaInsets();
    const { cartItems, addItem, decrementItem, removeItem, clearCart } = useCart();
    const { user } = useAuth();
    const [checkingOut, setCheckingOut] = useState(false);

    const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shipping = cartItems.length > 0 ? 500 : 0;
    const total = subtotal + shipping;
    const itemCount = cartItems.reduce((n, i) => n + i.quantity, 0);

    // Tab bar is position:absolute at 68 + insets.bottom — list must clear it
    const TAB_BAR_H = 68 + insets.bottom;

    function handleClearCart() {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        clearCart();
    }

    async function handleCheckout() {
        if (!user) {
            Alert.alert('Sign in required', 'Please sign in to place an order.');
            return;
        }
        try {
            setCheckingOut(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            const order = await createOrder(user.id, cartItems);
            clearCart();
            Alert.alert(
                '🎉 Order Placed!',
                `Order #${order.id} confirmed.\nTotal: KSh ${order.total.toLocaleString()}`,
                [{ text: 'Great!', style: 'default' }]
            );
        } catch (err: any) {
            Alert.alert('Checkout failed', err?.message ?? 'Please try again.');
        } finally {
            setCheckingOut(false);
        }
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>

            {/* ── Header ── */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>My Cart</Text>
                    {itemCount > 0 && (
                        <Text style={styles.itemCount}>
                            {itemCount} item{itemCount !== 1 ? 's' : ''}
                        </Text>
                    )}
                </View>
                {cartItems.length > 0 && (
                    <TouchableOpacity style={styles.clearBtn} onPress={handleClearCart}>
                        <Ionicons name="trash-outline" size={16} color={ROSE} />
                        <Text style={styles.clearText}>Clear</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* ── Cart items list ── */}
            <FlatList
                data={cartItems}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <CartItem
                        item={item}
                        onIncrement={() => addItem(item)}
                        onDecrement={() => decrementItem(item.id)}
                        onRemove={() => removeItem(item.id)}
                    />
                )}
                ListEmptyComponent={
                    <Animated.View entering={FadeIn.duration(400)} style={styles.emptyContainer}>
                        <View style={styles.emptyIconCircle}>
                            <Ionicons name="cart-outline" size={48} color={ROSE} />
                        </View>
                        <Text style={styles.emptyTitle}>Your cart is empty</Text>
                        <Text style={styles.emptySubtext}>
                            Discover our luxury handbag collection and add your favourites here.
                        </Text>
                    </Animated.View>
                }
                // Extra bottom padding = order summary card height + tab bar height
                contentContainerStyle={[
                    styles.list,
                    cartItems.length === 0
                        ? styles.listEmpty
                        : { paddingBottom: 260 + TAB_BAR_H }, // clears summary + tab bar
                ]}
                showsVerticalScrollIndicator={false}
            />

            {/* ── Order summary — pinned above tab bar ── */}
            {cartItems.length > 0 && (
                <View style={[styles.footer, { paddingBottom: insets.bottom + 16, marginBottom: TAB_BAR_H }]}>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Subtotal</Text>
                        <Text style={styles.summaryValue}>KSh {subtotal.toLocaleString()}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Shipping</Text>
                        <Text style={styles.summaryValue}>KSh {shipping.toLocaleString()}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.summaryRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>KSh {total.toLocaleString()}</Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.checkoutBtn, checkingOut && { opacity: 0.7 }]}
                        activeOpacity={0.85}
                        onPress={handleCheckout}
                        disabled={checkingOut}
                    >
                        <Ionicons name="lock-closed-outline" size={18} color="#fff" />
                        <Text style={styles.checkoutText}>
                            {checkingOut ? 'Placing Order…' : 'Proceed to Checkout'}
                        </Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FAF7F8' },

    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 16,
        backgroundColor: '#FAF7F8',
    },
    title: { fontSize: 28, fontWeight: '800', color: '#1a1a1a' },
    itemCount: { fontSize: 13, color: '#999', marginTop: 2 },
    clearBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: '#FFE5EC',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 50,
    },
    clearText: { fontSize: 13, color: ROSE, fontWeight: '600' },

    // List
    list: { paddingHorizontal: 16, paddingTop: 4 },
    listEmpty: { flex: 1 },

    // Empty state
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 80,
        paddingHorizontal: 40,
    },
    emptyIconCircle: {
        width: 100, height: 100,
        borderRadius: 50,
        backgroundColor: '#FFE5EC',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyTitle: { fontSize: 20, fontWeight: '700', color: '#1a1a1a', marginBottom: 10 },
    emptySubtext: { fontSize: 14, color: '#999', textAlign: 'center', lineHeight: 22 },

    // Order summary footer
    footer: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 24,
        paddingTop: 22,
        shadowColor: ROSE,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.10,
        shadowRadius: 16,
        elevation: 12,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    summaryLabel: { fontSize: 15, color: '#888' },
    summaryValue: { fontSize: 15, fontWeight: '600', color: '#1a1a1a' },
    divider: { height: 1, backgroundColor: '#F5E6EA', marginVertical: 10 },
    totalLabel: { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },
    totalValue: { fontSize: 20, fontWeight: '800', color: ROSE },
    checkoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: ROSE,
        borderRadius: 50,
        paddingVertical: 17,
        marginTop: 16,
        shadowColor: ROSE,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
        elevation: 6,
    },
    checkoutText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
