import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';

type Product = { id: string; name: string; price: number; image: string; description?: string };

export default function ProductCard({ product, onPress }: { product: Product; onPress: () => void }) {
    return (
        <TouchableOpacity style={styles.card} onPress={onPress}>
            <Image source={{ uri: product.image }} style={styles.image} />
            <Text style={styles.name}>{product.name}</Text>
            <Text style={styles.price}>${product.price}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: { borderRadius: 8, overflow: 'hidden', margin: 8 },
    image: { width: '100%', height: 150 },
    name: { fontSize: 14, fontWeight: '600', padding: 8 },
    price: { fontSize: 14, paddingHorizontal: 8, paddingBottom: 8 },
});
