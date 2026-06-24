import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
    View, Text, TextInput, StyleSheet,
    TouchableOpacity, Image, Dimensions,
    ScrollView, FlatList, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    useSharedValue, useAnimatedStyle,
    withSpring, withSequence, FadeInDown,
    withTiming, withRepeat, interpolateColor
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../src/store/AuthContext';
import { useCart } from '../../src/store/CartContext';
import { getProducts, type Product } from '../../src/services/productService';

const { width } = Dimensions.get('window');
const CARD_W = (width - 48) / 2;

const PRIMARY = '#f2a7bc';
const ROSE = '#d4547a';
const BG = '#FAF7F8';

const FILTER_TABS = ['All', 'Tote', 'Crossbody', 'Satchel', 'Shoulder', 'New', 'Luxury'];

// ── Brand Header ───────────────────────────────────────────────
function HeaderBrand() {
    const text = 'KeruBelle';
    const colorProgress = useSharedValue(0);

    useEffect(() => {
        // Color glow cycle (Red, Green, White, Gold, Purple)
        colorProgress.value = withRepeat(
            withTiming(4, { duration: 8000 }), // Cycle between 0, 1, 2, 3, 4
            -1, true
        );
    }, []);

    const colorStyle = useAnimatedStyle(() => {
        const animatedColor = interpolateColor(
            colorProgress.value,
            [0, 1, 2, 3, 4],
            ['#ee1249', '#048038', '#FFFFFF', '#0a10c7', '#B033FF'] // Red, Green, White, Blue, Purple
        );
        return {
            color: animatedColor,
            textShadowColor: animatedColor,
        };
    });

    return (
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 70, paddingTop: 10 }}>
            <Animated.Text
                allowFontScaling={false}
                style={[{
                    fontFamily: 'GreatVibes',
                    fontSize: 48,
                    lineHeight: 60,
                    paddingTop: 10,
                    paddingBottom: 10,
                    paddingRight: 40, // Generous padding to prevent the long tail of 'e' from clipping
                    letterSpacing: 1,
                    textShadowOffset: { width: 0, height: 3 },
                    textShadowRadius: 8
                }, colorStyle]}>
                {text}
            </Animated.Text>
        </View>
    );
}

// ── Star rating ────────────────────────────────────────────────
function Stars({ rating }: { rating: number }) {
    return (
        <View style={s.stars}>
            {[1, 2, 3, 4, 5].map(i => (
                <Ionicons
                    key={i}
                    name={i <= Math.floor(rating) ? 'star' : i - rating < 1 ? 'star-half' : 'star-outline'}
                    size={10}
                    color="#FFA500"
                />
            ))}
        </View>
    );
}

// ── Product card (grid) ────────────────────────────────────────
function ProductCard({ item, index, onPress }: { item: Product; index: number; onPress: () => void }) {
    const scale = useSharedValue(1);
    const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    const hasDiscount = item.discountPrice && item.discountPrice < item.price;
    const savings = hasDiscount ? item.price - item.discountPrice! : 0;
    const discountPct = hasDiscount ? Math.round((savings / item.price) * 100) : 0;
    const displayPrice = hasDiscount ? item.discountPrice! : item.price;

    return (
        <Animated.View
            entering={FadeInDown.delay(index * 60).springify().damping(18)}
            style={anim}
        >
            <TouchableOpacity
                style={s.card}
                activeOpacity={0.95}
                onPress={onPress}
                onPressIn={() => { scale.value = withSpring(0.96, { damping: 12 }); }}
                onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
            >
                <View style={s.cardImgWrapper}>
                    <Image source={{ uri: item.image }} style={s.cardImage} resizeMode="cover" />
                    {/* Tag or discount badge */}
                    {hasDiscount ? (
                        <View style={s.discountBadge}>
                            <Text style={s.discountBadgeText}>-{discountPct}%</Text>
                        </View>
                    ) : item.tag ? (
                        <View style={[s.tagBadge, item.tag === 'Luxury' && s.tagLuxury]}>
                            <Text style={s.tagText}>{item.tag}</Text>
                        </View>
                    ) : null}
                    <TouchableOpacity style={s.wishlistBtn} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                        <Ionicons name="heart-outline" size={16} color={ROSE} />
                    </TouchableOpacity>
                </View>
                <View style={s.cardBody}>
                    <Text style={s.cardName} numberOfLines={2}>{item.name}</Text>
                    <View style={s.cardMeta}>
                        <Stars rating={item.rating} />
                        <Text style={s.reviewCount}>{item.reviews >= 1000 ? `${(item.reviews / 1000).toFixed(1)}k` : item.reviews}</Text>
                    </View>
                    <View style={s.priceRow}>
                        <Text style={s.cardPrice}>KSh {displayPrice.toLocaleString()}</Text>
                        {hasDiscount && (
                            <Text style={s.originalPrice}>KSh {item.price.toLocaleString()}</Text>
                        )}
                    </View>
                    {hasDiscount && (
                        <View style={s.savingsBadge}>
                            <Text style={s.savingsText}>Save KSh {savings.toLocaleString()}</Text>
                        </View>
                    )}
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

// ── Featured card (horizontal scroll) ─────────────────────────
function FeaturedCard({ item, onPress }: { item: Product; onPress: () => void }) {
    const scale = useSharedValue(1);
    const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    return (
        <Animated.View style={anim}>
            <TouchableOpacity
                style={s.featuredCard}
                activeOpacity={0.95}
                onPress={onPress}
                onPressIn={() => { scale.value = withSpring(0.97, { damping: 12 }); }}
                onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
            >
                <Image source={{ uri: item.image }} style={s.featuredImage} resizeMode="cover" />
                <View style={s.featuredOverlay} />
                <View style={s.featuredInfo}>
                    <Text style={s.featuredName} numberOfLines={1}>{item.name}</Text>
                    <Text style={s.featuredPrice}>KSh {item.price.toLocaleString()}</Text>
                </View>
                <View style={s.featuredRating}>
                    <Ionicons name="star" size={11} color="#FFA500" />
                    <Text style={s.featuredRatingText}>{item.rating}</Text>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

// ── Animated cart badge for header ────────────────────────────
function HeaderCartBadge({ count }: { count: number }) {
    const scale = useSharedValue(1);
    const prevCount = useRef(0);

    useEffect(() => {
        if (count > prevCount.current) {
            scale.value = withSequence(
                withSpring(1.6, { damping: 5, stiffness: 400 }),
                withSpring(1, { damping: 10 }),
            );
        }
        prevCount.current = count;
    }, [count]);

    const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    if (count === 0) return null;

    return (
        <Animated.View style={[s.cartBadge, animStyle]}>
            <Text style={s.cartBadgeText}>{count > 9 ? '9+' : count}</Text>
        </Animated.View>
    );
}
export default function HomeScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const { cartItems } = useCart();

    const [products, setProducts] = useState<Product[]>([]);
    const [dbLoading, setDbLoading] = useState(true);
    const [fetchError, setFetchError] = useState(false);
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState('All');

    const cartCount = cartItems.reduce((n, i) => n + i.quantity, 0);

    // Fetch products from DB on mount
    useEffect(() => {
        setDbLoading(true);
        setFetchError(false);
        getProducts()
            .then(setProducts)
            .catch(e => {
                console.warn('Failed to load products:', e);
                setFetchError(true);
            })
            .finally(() => setDbLoading(false));
    }, []);

    const featured = products.filter(p => p.featured).length > 0
        ? products.filter(p => p.featured).slice(0, 5)
        : [...products].sort((a, b) => b.rating - a.rating).slice(0, 5);

    const newArrivals = products.filter(p => p.newArrival).slice(0, 8);

    const filtered = products.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
        const matchTab = activeTab === 'All'
            || p.category?.toLowerCase() === activeTab.toLowerCase()
            || p.tag === activeTab
            || (activeTab === 'New' && p.newArrival);
        return matchSearch && matchTab;
    });

    const goToProduct = useCallback((item: Product) => {
        Haptics.selectionAsync();
        router.push({ pathname: '/product-details', params: { product: JSON.stringify(item) } });
    }, [router]);

    return (
        <View style={s.container}>
            <FlatList
                data={filtered}
                keyExtractor={item => item.id}
                numColumns={2}
                showsVerticalScrollIndicator={false}
                columnWrapperStyle={filtered.length > 0 ? s.row : undefined}
                contentContainerStyle={[s.grid, { paddingBottom: 100 + insets.bottom }]}
                renderItem={({ item, index }) => (
                    <ProductCard item={item} index={index} onPress={() => goToProduct(item)} />
                )}
                ListHeaderComponent={
                    <View>
                        {/* ── Top header ── */}
                        <View style={[s.header, { paddingTop: insets.top + 12 }]}>
                            <View style={s.headerTop}>
                                <View style={{ flex: 1, alignItems: 'center', marginRight: 20 }}>
                                    <HeaderBrand />
                                </View>

                                <TouchableOpacity
                                    style={s.cartBtn}
                                    onPress={() => router.push('/(tabs)/cart' as any)}
                                >
                                    <Ionicons name="cart-outline" size={22} color="#1a1a1a" />
                                    <HeaderCartBadge count={cartCount} />
                                </TouchableOpacity>
                            </View>

                            {/* Search bar */}
                            <View style={s.searchRow}>
                                <View style={s.searchBar}>
                                    <Ionicons name="search-outline" size={18} color="#C4A0AE" />
                                    <TextInput
                                        style={s.searchInput}
                                        placeholder="Search luxury bags…"
                                        placeholderTextColor="#C4A0AE"
                                        value={search}
                                        onChangeText={setSearch}
                                    />
                                    {search.length > 0 && (
                                        <TouchableOpacity onPress={() => setSearch('')}>
                                            <Ionicons name="close-circle" size={18} color="#C4A0AE" />
                                        </TouchableOpacity>
                                    )}
                                </View>
                                <TouchableOpacity style={s.filterBtn}>
                                    <Ionicons name="options-outline" size={20} color={ROSE} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* ── Hero banner ── */}
                        <View style={s.heroBanner}>
                            <Image
                                source={{ uri: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80' }}
                                style={s.heroImage}
                                resizeMode="cover"
                            />
                            <View style={s.heroOverlay} />
                            <View style={s.heroContent}>
                                <View style={s.heroBadge}>
                                    <Text style={s.heroBadgeText}>New Collection</Text>
                                </View>
                                <Text style={s.heroTitle}>Luxury Bags{'\n'}for Every Occasion</Text>
                                <TouchableOpacity style={s.heroBtn} onPress={() => router.push('/(tabs)/categories' as any)}>
                                    <Text style={s.heroBtnText}>Shop Now</Text>
                                    <Ionicons name="arrow-forward" size={14} color={ROSE} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* ── Featured ── */}
                        {!dbLoading && products.length > 0 && (
                            <>
                                <View style={s.sectionHeader}>
                                    <Text style={s.sectionTitle}>Featured</Text>
                                    <TouchableOpacity style={s.seeAllBtn}>
                                        <Text style={s.seeAllText}>See all</Text>
                                        <Ionicons name="chevron-forward" size={13} color={ROSE} />
                                    </TouchableOpacity>
                                </View>
                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={s.featuredList}
                                >
                                    {featured.map(item => (
                                        <FeaturedCard key={item.id} item={item} onPress={() => goToProduct(item)} />
                                    ))}
                                </ScrollView>
                            </>
                        )}

                        {/* ── New Arrivals ── */}
                        {!dbLoading && newArrivals.length > 0 && (
                            <>
                                <View style={s.sectionHeader}>
                                    <Text style={s.sectionTitle}>New Arrivals</Text>
                                    <TouchableOpacity style={s.seeAllBtn} onPress={() => setActiveTab('New')}>
                                        <Text style={s.seeAllText}>See all</Text>
                                        <Ionicons name="chevron-forward" size={13} color={ROSE} />
                                    </TouchableOpacity>
                                </View>
                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={s.featuredList}
                                >
                                    {newArrivals.map(item => (
                                        <FeaturedCard key={item.id} item={item} onPress={() => goToProduct(item)} />
                                    ))}
                                </ScrollView>
                            </>
                        )}

                        {/* ── Filter tabs ── */}
                        <View style={s.sectionHeader}>
                            <Text style={s.sectionTitle}>All Bags</Text>
                        </View>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={s.filterTabs}
                        >
                            {FILTER_TABS.map(tab => (
                                <TouchableOpacity
                                    key={tab}
                                    style={[s.filterTab, activeTab === tab && s.filterTabActive]}
                                    onPress={() => {
                                        Haptics.selectionAsync();
                                        setActiveTab(tab);
                                    }}
                                >
                                    <Text style={[s.filterTabText, activeTab === tab && s.filterTabTextActive]}>
                                        {tab}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                }
                ListEmptyComponent={
                    <View style={s.emptyContainer}>
                        {dbLoading ? (
                            <>
                                <ActivityIndicator size="large" color={ROSE} />
                                <Text style={s.emptyText}>Loading collection…</Text>
                            </>
                        ) : fetchError ? (
                            <>
                                <Ionicons name="cloud-offline-outline" size={48} color="#ddd" />
                                <Text style={s.emptyText}>Couldn't load products</Text>
                                <Text style={s.emptySubText}>Check your connection or server, then pull to refresh</Text>
                                <TouchableOpacity
                                    style={s.retryBtn}
                                    onPress={() => {
                                        setDbLoading(true);
                                        setFetchError(false);
                                        getProducts()
                                            .then(setProducts)
                                            .catch(() => setFetchError(true))
                                            .finally(() => setDbLoading(false));
                                    }}
                                >
                                    <Text style={s.retryText}>Retry</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <>
                                <Ionicons name="bag-outline" size={48} color="#ddd" />
                                <Text style={s.emptyText}>No products found</Text>
                            </>
                        )}
                    </View>
                }
            />
        </View>
    );
}

// ── Styles ─────────────────────────────────────────────────────
const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: BG },
    emptyContainer: {
        flex: 1, justifyContent: 'center', alignItems: 'center',
        gap: 12, paddingVertical: 60, paddingHorizontal: 32,
    },
    emptyText: { fontSize: 15, color: '#aaa', fontWeight: '600', textAlign: 'center' },
    emptySubText: { fontSize: 13, color: '#ccc', textAlign: 'center', lineHeight: 20 },
    retryBtn: {
        marginTop: 8, backgroundColor: ROSE, borderRadius: 50,
        paddingHorizontal: 28, paddingVertical: 12,
    },
    retryText: { fontSize: 14, fontWeight: '700', color: '#fff' },

    // Header
    header: {
        backgroundColor: PRIMARY,
        paddingHorizontal: 28, // 16 + 12 (counteracts grid padding)
        paddingBottom: 20,
        marginHorizontal: -12, // counteract FlatList's grid padding
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    headerSub: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.85)',
        fontWeight: '500',
        marginBottom: 2,
    },
    greeting: {
        fontSize: 26,
        fontWeight: '800',
        color: '#fff',
        letterSpacing: 0.3,
    },
    cartBtn: {
        width: 46, height: 46,
        borderRadius: 23,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cartBadge: {
        position: 'absolute',
        top: 6, right: 6,
        width: 16, height: 16,
        borderRadius: 8,
        backgroundColor: ROSE,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cartBadgeText: { fontSize: 9, fontWeight: '800', color: '#fff' },

    // Search
    searchRow: { flexDirection: 'row', gap: 10 },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 50,
        paddingHorizontal: 14,
        paddingVertical: 11,
        gap: 8,
        shadowColor: '#C06080',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
        elevation: 3,
    },
    searchInput: { flex: 1, fontSize: 14, color: '#1a1a1a' },
    filterBtn: {
        width: 46, height: 46,
        borderRadius: 23,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#C06080',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
        elevation: 3,
    },

    // Hero banner
    heroBanner: {
        margin: 16,
        borderRadius: 24,
        overflow: 'hidden',
        height: 200,
        shadowColor: ROSE,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.20,
        shadowRadius: 16,
        elevation: 8,
    },
    heroImage: { ...StyleSheet.absoluteFillObject },
    heroOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(30, 10, 20, 0.42)',
    },
    heroContent: {
        flex: 1,
        padding: 20,
        justifyContent: 'flex-end',
    },
    heroBadge: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(255,255,255,0.22)',
        borderRadius: 50,
        paddingHorizontal: 12,
        paddingVertical: 4,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.35)',
    },
    heroBadgeText: { fontSize: 11, color: '#fff', fontWeight: '600', letterSpacing: 0.5 },
    heroTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#fff',
        lineHeight: 30,
        marginBottom: 14,
        letterSpacing: 0.2,
    },
    heroBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        backgroundColor: '#fff',
        borderRadius: 50,
        paddingHorizontal: 18,
        paddingVertical: 9,
    },
    heroBtnText: { fontSize: 13, fontWeight: '700', color: ROSE },

    // Section headers
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 12,
        marginTop: 4,
    },
    sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1a1a1a', letterSpacing: 0.2 },
    seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    seeAllText: { fontSize: 13, color: ROSE, fontWeight: '600' },

    // Featured horizontal cards
    featuredList: { paddingHorizontal: 16, gap: 12, paddingBottom: 4 },
    featuredCard: {
        width: 160,
        height: 200,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: ROSE,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 5,
    },
    featuredImage: { ...StyleSheet.absoluteFillObject },
    featuredOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(20, 5, 12, 0.38)',
    },
    featuredInfo: {
        position: 'absolute',
        bottom: 12, left: 12, right: 12,
    },
    featuredName: { fontSize: 13, fontWeight: '700', color: '#fff', marginBottom: 3 },
    featuredPrice: { fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
    featuredRating: {
        position: 'absolute',
        top: 10, right: 10,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 50,
        paddingHorizontal: 7,
        paddingVertical: 3,
    },
    featuredRatingText: { fontSize: 11, color: '#fff', fontWeight: '700' },

    // Filter tabs
    filterTabs: {
        paddingHorizontal: 16,
        gap: 8,
        paddingBottom: 14,
    },
    filterTab: {
        paddingHorizontal: 18,
        paddingVertical: 8,
        borderRadius: 50,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#F0D8E0',
    },
    filterTabActive: {
        backgroundColor: ROSE,
        borderColor: ROSE,
    },
    filterTabText: { fontSize: 13, fontWeight: '600', color: '#888' },
    filterTabTextActive: { color: '#fff' },

    // Product grid
    grid: { paddingHorizontal: 12 },
    row: { justifyContent: 'space-between', marginBottom: 12 },

    // Product card
    card: {
        width: CARD_W,
        backgroundColor: '#fff',
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#C06080',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.10,
        shadowRadius: 10,
        elevation: 4,
    },
    cardImgWrapper: { position: 'relative' },
    cardImage: { width: '100%', height: 190 },
    tagBadge: {
        position: 'absolute',
        top: 10, left: 10,
        backgroundColor: ROSE,
        borderRadius: 50,
        paddingHorizontal: 9,
        paddingVertical: 3,
    },
    tagLuxury: { backgroundColor: '#8B6914' },
    tagText: { fontSize: 10, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },
    wishlistBtn: {
        position: 'absolute',
        top: 8, right: 8,
        width: 30, height: 30,
        borderRadius: 15,
        backgroundColor: 'rgba(255,255,255,0.92)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardBody: { padding: 10 },
    cardName: {
        fontSize: 13, fontWeight: '600',
        color: '#1a1a1a', lineHeight: 18,
        marginBottom: 5,
    },
    cardMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 6,
    },
    stars: { flexDirection: 'row', gap: 1 },
    reviewCount: { fontSize: 10, color: '#aaa' },
    cardPrice: {
        fontSize: 15, fontWeight: '800',
        color: ROSE,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    originalPrice: {
        fontSize: 12,
        color: '#aaa',
        textDecorationLine: 'line-through',
        fontWeight: '500',
    },
    discountBadge: {
        position: 'absolute',
        top: 10, left: 10,
        backgroundColor: '#ef4444',
        borderRadius: 50,
        paddingHorizontal: 9,
        paddingVertical: 3,
    },
    discountBadgeText: { fontSize: 10, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },
    savingsBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#dcfce7',
        borderRadius: 6,
        paddingHorizontal: 7,
        paddingVertical: 2,
    },
    savingsText: { fontSize: 10, fontWeight: '700', color: '#16a34a' },
});
