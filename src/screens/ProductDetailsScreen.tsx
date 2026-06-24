import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import Button from '../components/Button';
import { useCart } from '../store/CartContext';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetails'>;

export default function ProductDetailsScreen({ route, navigation }: Props) {
    const { product } = route.params;
    const { addItem } = useCart();

    function handleAddToCart() {
        addItem(product);
        navigation.navigate('Main');
    }

    return (
        <ScrollView style={styles.container}>
            <Image source={{ uri: product.image }} style={styles.image} />
            <View style={styles.info}>
                <Text style={styles.name}>{product.name}</Text>
                <Text style={styles.price}>${product.price}</Text>
                {product.description && (
                    <Text style={styles.description}>{product.description}</Text>
                )}
                <Button title="Add to Cart" onPress={handleAddToCart} />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    image: { width: '100%', height: 300 },
    info: { padding: 16 },
    name: { fontSize: 22, fontWeight: '700' },
    price: { fontSize: 18, marginTop: 8 },
    description: { fontSize: 14, marginTop: 12, color: '#555' },
});
