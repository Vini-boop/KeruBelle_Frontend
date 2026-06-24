import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { TabParamList } from '../navigation/TabNavigator';
import Header from '../components/Header';
import CategoryItem from '../components/CategoryItem';
import ProductCard from '../components/ProductCard';
import { getProductsByCategory } from '../services/productService';

type Category = { id: string; name: string };
type Product = { id: string; name: string; price: number; image: string; description?: string };
type Props = CompositeScreenProps<
    BottomTabScreenProps<TabParamList, 'Categories'>,
    NativeStackScreenProps<RootStackParamList>
>;

const CATEGORIES: Category[] = [
    { id: '1', name: 'All' },
    { id: '2', name: 'Tops' },
    { id: '3', name: 'Bottoms' },
    { id: '4', name: 'Dresses' },
    { id: '5', name: 'Accessories' },
];

export default function CategoryScreen({ navigation }: Props) {
    const [selected, setSelected] = useState('1');
    const [products, setProducts] = useState<Product[]>([]);

    useEffect(() => {
        getProductsByCategory(selected).then(setProducts);
    }, [selected]);

    return (
        <View style={styles.container}>
            <Header title="Categories" />
            <FlatList
                data={CATEGORIES}
                horizontal
                keyExtractor={(item) => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categories}
                renderItem={({ item }) => (
                    <CategoryItem
                        category={item}
                        isSelected={item.id === selected}
                        onPress={() => setSelected(item.id)}
                    />
                )}
            />
            <FlatList
                data={products}
                keyExtractor={(item) => item.id}
                numColumns={2}
                contentContainerStyle={styles.products}
                renderItem={({ item }) => (
                    <ProductCard
                        product={item}
                        onPress={() => navigation.navigate('ProductDetails', { product: item })}
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    categories: { paddingHorizontal: 16, paddingVertical: 12 },
    products: { paddingHorizontal: 8 },
});
