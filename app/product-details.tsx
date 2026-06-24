import React, { useState } from 'react';
import {
    View, Text, Image, StyleSheet,
    ScrollView, TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../src/store/CartContext';
import AddToCartToast from '../src/components/AddToCartToast';

const ROSE = '#d4547a';
const PRIMARY = '#f2a7bc';

export default function ProductDetailsScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { product: productParam } = useLocalSearchParams<{ product: string }>();
    const product = JSON.parse(productParam);
    const { addItem } = useCart();

    const [liked, setLiked] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [toastVisible, setToastVisible] = useState(false);
    const [adding, setAdding] = useState(false);

    // Button animation values
    const btnScale = useSharedValue(1);
    const btnWidth = useSharedValue(1);   // 1 = full, 0 = shrunk to circle
    const checkOpacity = useSharedValue(0);
    const cartOpacity = useSharedValue(1);

    // Like button animation
    const heartScale = useSharedValue(1);

    const btnAnimStyle = useAnimatedStyle(() => ({
        transform: [{ scale: btnScale.value }],
    }));

    const cartIconStyle = useAnimatedStyle(() => ({
        opacity: cartOpacity.value,
    }));

    const checkIconStyle = useAnimatedStyle(() => ({
        opacity: checkOpacity.value,
        transform: [{ scale: checkOpacity.value }],
    }));

    const heartAnimStyle = useAnimatedStyle(() => ({
        transform: [{ scale: heartScale.value }],
    }));

    async function handleAddToCart() {
        if (adding) return;
        setAdding(true);

        // Haptic feedback
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        // Button press animation
        btnScale.value = withSequence(
            withSpring(0.93, { damping: 10 }),
            withSpring(1, { damping: 12 })
        );

        // Swap cart icon → checkmark
        cartOpacity.value = withTiming(0, { duration: 150 });
        checkOpacity.value = withSequence(
            withTiming(0, { duration: 0 }),
            withSpring(1, { damping: 10, stiffness: 200 })
        );

        // Add to cart
        for (let i = 0; i < quantity; i++) addItem(product);

        // Show toast
        setToastVisible(true);

        // Reset button after 2s
        setTimeout(() => {
            cartOpacity.value = withTiming(1, { duration: 200 });
            checkOpacity.value = withTiming(0, { duration: 200 });
            setAdding(false);
        }, 2000);
    }

    async function handleLike() {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        heartScale.value = withSequence(
            withSpring(1.35, { damping: 6, stiffness: 300 }),
            withSpring(1, { damping: 10 })
        );
        setLiked(l => !l);
    }

    function handleQtyChange(delta: number) {
        const next = quantity + delta;
        if (next < 1) return;
        Haptics.selectionAsync();
        setQuantity(next);
    }

    return (
        <View style={styles.container}>
            {/* Floating toast */}
            <AddToCartToast
                visible={toastVisible}
                productName={product.name}
                quantity={quantity}
                onHide={() => setToastVisible(false)}
            />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
                {/* Hero image */}
                <View style={styles.imageWrapper}>
                    <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />

                    {/* Gradient overlay at bottom of image */}
                    <View style={styles.imageGradient} />

                    {/* Back button */}
                    <TouchableOpacity
                        style={[styles.floatBtn, { top: insets.top + 12, left: 20 }]}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={20} color="#1a1a1a" />
                    </TouchableOpacity>

                    {/* Like button */}
                    <TouchableOpacity
                        style={[styles.floatBtn, { top: insets.top + 12, right: 20 }]}
                        onPress={handleLike}
                        activeOpacity={0.9}
                    >
                        <Animated.View style={heartAnimStyle}>
                            <Ionicons
                                name={liked ? 'heart' : 'heart-outline'}
                                size={20}
                                color={liked ? ROSE : '#1a1a1a'}
                            />
                        </Animated.View>
                    </TouchableOpacity>
                </View>

                <View style={styles.info}>
                    {/* Name + rating */}
                    <View style={styles.nameRow}>
                        <Text style={styles.name}>{product.name}</Text>
                        <View style={styles.ratingBadge}>
                            <Ionicons name="star" size={13} color="#FFA500" />
                            <Text style={styles.ratingText}>{product.rating ?? '4.5'}</Text>
                        </View>
                    </View>

                    <Text style={styles.price}>KSh {Number(product.price).toLocaleString()}</Text>

                    {/* Description */}
                    {product.description && (
                        <View style={styles.descriptionBox}>
                            <Text style={styles.sectionLabel}>About this bag</Text>
                            <Text style={styles.description}>{product.description}</Text>
                        </View>
                    )}

                    {/* Quantity selector */}
                    <Text style={styles.sectionLabel}>Quantity</Text>
                    <View style={styles.quantityRow}>
                        <TouchableOpacity
                            style={[styles.qtyBtn, quantity === 1 && styles.qtyBtnDisabled]}
                            onPress={() => handleQtyChange(-1)}
                        >
                            <Ionicons name="remove" size={18} color={quantity === 1 ? '#ccc' : '#1a1a1a'} />
                        </TouchableOpacity>
                        <Text style={styles.qtyValue}>{quantity}</Text>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => handleQtyChange(1)}>
                            <Ionicons name="add" size={18} color="#1a1a1a" />
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* Sticky footer */}
            <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
                <View style={styles.totalWrapper}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>
                        KSh {(product.price * quantity).toLocaleString()}
                    </Text>
                </View>

                <Animated.View style={btnAnimStyle}>
                    <TouchableOpacity
                        style={[styles.addToCartBtn, adding && styles.addToCartBtnActive]}
                        onPress={handleAddToCart}
                        activeOpacity={0.9}
                    >
                        {/* Cart icon (fades out when adding) */}
                        <Animated.View style={[StyleSheet.absoluteFill, styles.btnIconRow, cartIconStyle]}>
                            <Ionicons name="cart-outline" size={20} color="#fff" />
                            <Text style={styles.addToCartText}>Add to Cart</Text>
                        </Animated.View>

                        {/* Checkmark (fades in when added) */}
                        <Animated.View style={[StyleSheet.absoluteFill, styles.btnIconRow, checkIconStyle]}>
                            <Ionicons name="checkmark-circle" size={22} color="#fff" />
                            <Text style={styles.addToCartText}>Added!</Text>
                        </Animated.View>

                        {/* Invisible spacer to keep button size stable */}
                        <View style={styles.btnSpacer}>
                            <Text style={[styles.addToCartText, { opacity: 0 }]}>Add to Cart</Text>
                        </View>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },

    // Image
    imageWrapper: { position: 'relative' },
    image: { width: '100%', height: 360 },
    imageGradient: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        height: 80,
        backgroundColor: 'transparent',
        // Simulated gradient via opacity
    },
    floatBtn: {
        position: 'absolute',
        width: 42, height: 42, borderRadius: 21,
        backgroundColor: 'rgba(255,255,255,0.95)',
        justifyContent: 'center', alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12, shadowRadius: 8,
        elevation: 5,
    },

    // Info
    info: { padding: 20 },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 6,
    },
    name: {
        fontSize: 22, fontWeight: '700', color: '#1a1a1a',
        flex: 1, marginRight: 12, lineHeight: 28,
    },
    ratingBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: '#FFF8E1',
        paddingHorizontal: 10, paddingVertical: 5,
        borderRadius: 20, marginTop: 2,
    },
    ratingText: { fontSize: 13, fontWeight: '700', color: '#FFA500' },
    price: {
        fontSize: 24, fontWeight: '800', color: ROSE,
        marginBottom: 20, letterSpacing: 0.3,
    },
    descriptionBox: {
        backgroundColor: '#FFF5F7',
        borderRadius: 16,
        padding: 14,
        marginBottom: 20,
    },
    sectionLabel: {
        fontSize: 13, fontWeight: '700', color: '#999',
        textTransform: 'uppercase', letterSpacing: 1,
        marginBottom: 10,
    },
    description: { fontSize: 14, color: '#555', lineHeight: 22 },

    // Quantity
    quantityRow: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#F8F8F8',
        borderRadius: 50,
        alignSelf: 'flex-start',
        padding: 4,
    },
    qtyBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: '#fff',
        justifyContent: 'center', alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08, shadowRadius: 4,
        elevation: 2,
    },
    qtyBtnDisabled: {
        backgroundColor: '#f5f5f5',
        shadowOpacity: 0,
        elevation: 0,
    },
    qtyValue: {
        fontSize: 18, fontWeight: '700', color: '#1a1a1a',
        minWidth: 44, textAlign: 'center',
    },

    // Footer
    footer: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#F5E6EA',
        shadowColor: ROSE,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 10,
    },
    totalWrapper: { flex: 1 },
    totalLabel: { fontSize: 12, color: '#999', textTransform: 'uppercase', letterSpacing: 0.8 },
    totalValue: { fontSize: 22, fontWeight: '800', color: '#1a1a1a', marginTop: 2 },

    // Add to cart button
    addToCartBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: ROSE,
        borderRadius: 50,
        paddingVertical: 15,
        paddingHorizontal: 28,
        minWidth: 160,
        overflow: 'hidden',
    },
    addToCartBtnActive: {
        backgroundColor: '#b03d62',
    },
    btnIconRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    btnSpacer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        opacity: 0,
    },
    addToCartText: {
        fontSize: 16, fontWeight: '700', color: '#fff',
    },
});
