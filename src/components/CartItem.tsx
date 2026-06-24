import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
    withSequence,
    FadeInDown,
    FadeOutLeft,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { CartProduct } from '../store/CartContext';

const ROSE = '#d4547a';

type Props = {
    item: CartProduct;
    onIncrement: () => void;
    onDecrement: () => void;
    onRemove: () => void;
};

export default function CartItem({ item, onIncrement, onDecrement, onRemove }: Props) {
    const removeScale = useSharedValue(1);
    const addScale = useSharedValue(1);
    const subScale = useSharedValue(1);

    const removeStyle = useAnimatedStyle(() => ({ transform: [{ scale: removeScale.value }] }));
    const addStyle = useAnimatedStyle(() => ({ transform: [{ scale: addScale.value }] }));
    const subStyle = useAnimatedStyle(() => ({ transform: [{ scale: subScale.value }] }));

    function handleIncrement() {
        addScale.value = withSequence(
            withSpring(1.3, { damping: 8 }),
            withSpring(1, { damping: 10 })
        );
        Haptics.selectionAsync();
        onIncrement();
    }

    function handleDecrement() {
        subScale.value = withSequence(
            withSpring(1.3, { damping: 8 }),
            withSpring(1, { damping: 10 })
        );
        Haptics.selectionAsync();
        onDecrement();
    }

    function handleRemove() {
        removeScale.value = withSequence(
            withSpring(0.8, { damping: 8 }),
            withSpring(1, { damping: 10 })
        );
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onRemove();
    }

    return (
        <Animated.View
            entering={FadeInDown.springify().damping(16)}
            exiting={FadeOutLeft.duration(250)}
            style={styles.card}
        >
            <Image source={{ uri: item.image }} style={styles.image} />

            <View style={styles.info}>
                <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.price}>KSh {item.price.toLocaleString()}</Text>

                <View style={styles.controls}>
                    {/* Quantity stepper */}
                    <View style={styles.stepper}>
                        <Animated.View style={subStyle}>
                            <TouchableOpacity
                                style={[styles.stepBtn, item.quantity === 1 && styles.stepBtnDanger]}
                                onPress={handleDecrement}
                                activeOpacity={0.8}
                            >
                                <Ionicons
                                    name={item.quantity === 1 ? 'trash-outline' : 'remove'}
                                    size={15}
                                    color={item.quantity === 1 ? ROSE : '#555'}
                                />
                            </TouchableOpacity>
                        </Animated.View>

                        <Text style={styles.quantity}>{item.quantity}</Text>

                        <Animated.View style={addStyle}>
                            <TouchableOpacity
                                style={styles.stepBtn}
                                onPress={handleIncrement}
                                activeOpacity={0.8}
                            >
                                <Ionicons name="add" size={15} color="#555" />
                            </TouchableOpacity>
                        </Animated.View>
                    </View>

                    {/* Line total */}
                    <Text style={styles.lineTotal}>
                        KSh {(item.price * item.quantity).toLocaleString()}
                    </Text>
                </View>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 14,
        marginBottom: 12,
        shadowColor: '#C06080',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.10,
        shadowRadius: 10,
        elevation: 4,
    },
    image: {
        width: 88, height: 88,
        borderRadius: 14,
        backgroundColor: '#FFF0F4',
    },
    info: {
        marginLeft: 14, flex: 1,
        justifyContent: 'space-between',
    },
    name: {
        fontSize: 14, fontWeight: '600',
        color: '#1a1a1a', lineHeight: 20,
    },
    price: {
        fontSize: 15, fontWeight: '700',
        color: ROSE, marginTop: 4,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    stepper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F8F8',
        borderRadius: 50,
        padding: 3,
        gap: 2,
    },
    stepBtn: {
        width: 30, height: 30,
        borderRadius: 15,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 3,
        elevation: 1,
    },
    stepBtnDanger: {
        backgroundColor: '#FFE5EC',
    },
    quantity: {
        fontSize: 14, fontWeight: '700',
        color: '#1a1a1a',
        minWidth: 28, textAlign: 'center',
    },
    lineTotal: {
        fontSize: 14, fontWeight: '700',
        color: '#1a1a1a',
    },
});
