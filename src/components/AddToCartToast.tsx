import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
    withSequence,
    Easing,
    runOnJS,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const ROSE = '#d4547a';

type Props = {
    visible: boolean;
    productName: string;
    quantity: number;
    onHide: () => void;
};

export default function AddToCartToast({ visible, productName, quantity, onHide }: Props) {
    const translateY = useSharedValue(-100);
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.8);

    useEffect(() => {
        if (visible) {
            // Animate in
            translateY.value = withSpring(0, { damping: 16, stiffness: 180 });
            opacity.value = withTiming(1, { duration: 250 });
            scale.value = withSequence(
                withSpring(1.05, { damping: 10 }),
                withSpring(1, { damping: 12 })
            );

            // Auto-hide after 3s
            const timer = setTimeout(() => {
                translateY.value = withTiming(-100, { duration: 300, easing: Easing.in(Easing.ease) });
                opacity.value = withTiming(0, { duration: 300 }, () => {
                    runOnJS(onHide)();
                });
            }, 3000);

            return () => clearTimeout(timer);
        }
    }, [visible]);

    const animStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: translateY.value },
            { scale: scale.value },
        ],
        opacity: opacity.value,
    }));

    if (!visible) return null;

    return (
        <Animated.View style={[styles.container, animStyle]}>
            <View style={styles.iconCircle}>
                <Ionicons name="checkmark-circle" size={24} color="#fff" />
            </View>
            <View style={styles.textContainer}>
                <Text style={styles.title}>Added to Cart!</Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                    {productName} {quantity > 1 ? `x${quantity}` : ''}
                </Text>
            </View>
            <Ionicons name="cart" size={20} color={ROSE} />
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 60,
        left: 16,
        right: 16,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 14,
        paddingLeft: 12,
        shadowColor: ROSE,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
        elevation: 10,
        zIndex: 9999,
        borderWidth: 1,
        borderColor: '#FFE5EC',
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: ROSE,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
        marginRight: 8,
    },
    title: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 2,
    },
    subtitle: {
        fontSize: 13,
        color: '#666',
    },
});
