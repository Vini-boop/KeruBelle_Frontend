import React from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import CartItem from '../components/CartItem';
import Button from '../components/Button';
import { useCart } from '../store/CartContext';

export default function CartScreen() {
    const { cartItems, clearCart } = useCart();

    const total = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    return (
        <View style={styles.container}>
            <FlatList
                data={cartItems}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <CartItem item={item} />}
                ListEmptyComponent={<Text style={styles.empty}>Your cart is empty.</Text>}
            />
            {cartItems.length > 0 && (
                <View style={styles.footer}>
                    <Text style={styles.total}>Total: ${total.toFixed(2)}</Text>
                    <Button title="Checkout" onPress={clearCart} />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16 },
    empty: { textAlign: 'center', marginTop: 40, color: '#999' },
    footer: { paddingTop: 16, borderTopWidth: 1, borderColor: '#eee' },
    total: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
});
