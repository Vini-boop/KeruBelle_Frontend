import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function CategoryItem({ category, onPress, isSelected }) {
    return (
        <TouchableOpacity
            style={[styles.item, isSelected && styles.selected]}
            onPress={onPress}
        >
            <Text style={styles.label}>{category.name}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    item: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8 },
    selected: { backgroundColor: '#000' },
    label: { fontSize: 14 },
});
