import React, { useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, ScrollView,
    TouchableOpacity, Image, TextInput,
    Dimensions, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    useSharedValue, useAnimatedStyle,
    withTiming, withSpring, interpolateColor,
    FadeInRight, FadeInDown,
    Easing,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');
const CONTENT_W = width - 80; // screen minus sidebar

// ── Palette ────────────────────────────────────────────────────
const ROSE = '#d4547a';
const ROSE_PALE = '#F8A5C2';
const SIDEBAR_BG = '#FFF5F7';
const ACTIVE_BG = '#FCE4EC';
const CONTENT_BG = '#FAF7F8';
const DARK = '#1E1E1E';
const MID = '#888';

// ── Category hero images (one per category) ────────────────────
const CAT_HEROES: Record<string, string> = {
    '1': 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80',
    '2': 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600&q=80',
    '3': 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80',
    '4': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80',
    '5': 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80',
    '6': 'https://images.unsplash.com/photo-1575032617751-6ddec2089882?w=600&q=80',
};

const CAT_TAGLINES: Record<string, string> = {
    '1': 'Evening elegance, redefined',
    '2': 'Hands-free, effortlessly chic',
    '3': 'Carry more, in style',
    '4': 'Small bag, big statement',
    '5': 'Timeless. Rare. Coveted.',
    '6': 'Fresh drops, just arrived',
};

const CAT_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
    '1': 'bag-handle-outline',
    '2': 'git-merge-outline',
    '3': 'briefcase-outline',
    '4': 'wallet-outline',
    '5': 'diamond-outline',
    '6': 'sparkles-outline',
};

// ── Types ──────────────────────────────────────────────────────
type SubCategory = { id: string; name: string; image: string; description: string };
type Group = { title: string; items: SubCategory[] };
type Category = { id: string; name: string; image: string; groups: Group[] };

// ── Data ───────────────────────────────────────────────────────
const CATEGORIES: Category[] = [
    {
        id: '1', name: 'Clutch',
        image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=100&q=80',
        groups: [
            {
                title: 'Clutch & Handheld',
                items: [
                    { id: 'c1', name: 'Clutch', image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&q=80', description: 'Small handbag designed to be handheld or carried under the arm. Perfect for evening occasions.' },
                    { id: 'c2', name: 'Envelope Clutch', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80', description: 'Slim clutch with a triangle flap closure, designed to resemble an envelope.' },
                    { id: 'c3', name: 'Wristlet', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80', description: 'Wallet or clutch with a loop-shaped strap designed to be worn around the wrist.' },
                    { id: 'c4', name: 'Pochette', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80', description: 'Small, flat bag that can be used as a clutch or a pouch.' },
                    { id: 'c5', name: 'Box Clutch', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&q=80', description: 'Structured bag with a boxy shape, often adorned with intricate details.' },
                    { id: 'c6', name: 'Minaudière', image: 'https://images.unsplash.com/photo-1575032617751-6ddec2089882?w=400&q=80', description: 'Small hard-cased clutch richly embellished with beads or crystals.' },
                ],
            },
            {
                title: 'Structured Handheld',
                items: [
                    { id: 'c7', name: 'Box Bag', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80', description: 'Hard, boxy shaped handbag — sleeker and sturdier than traditional soft handbags.' },
                    { id: 'c8', name: 'Boston Bag', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80', description: 'Barrel-shaped bag with a top zipper closure and two top handles.' },
                    { id: 'c9', name: "Doctor's Bag", image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80', description: 'Originally used by physicians. Modern versions feature multiple pockets.' },
                    { id: 'c10', name: 'Trapeze Bag', image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&q=80', description: 'Distinctive trapezoid shape with a flap cover and signature winged sides.' },
                    { id: 'c11', name: 'Bowling Bag', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80', description: 'Retro trapezium shape with a wider base and double top handles.' },
                    { id: 'c12', name: 'Gladstone Bag', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&q=80', description: 'Boxy briefcase-like travel bag with a hinged rigid frame.' },
                ],
            },
        ],
    },
    {
        id: '2', name: 'Crossbody',
        image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=100&q=80',
        groups: [
            {
                title: 'Crossbody Bags',
                items: [
                    { id: 's1', name: 'Satchel', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80', description: 'Rectangular leather bag with a flap cover and long shoulder strap.' },
                    { id: 's2', name: 'Saddle Bag', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&q=80', description: 'Horseshoe-shaped crossbody bag inspired by equestrian saddle bags.' },
                    { id: 's3', name: 'Messenger Bag', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80', description: 'Large horizontal crossbody bag with a long adjustable strap.' },
                    { id: 's4', name: 'Quilted Sling', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80', description: 'Handbag made from quilted fabric. Inspired by Chanel 2.55.' },
                    { id: 's5', name: 'Camera Bag', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80', description: 'Compact crossbody bag sized for small cameras.' },
                    { id: 's6', name: 'Baguette Bag', image: 'https://images.unsplash.com/photo-1575032617751-6ddec2089882?w=400&q=80', description: 'Long, narrow handbag resembling a French baguette. Made iconic by Fendi.' },
                ],
            },
            {
                title: 'Shoulder Bags',
                items: [
                    { id: 's7', name: 'Hobo Bag', image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&q=80', description: "Slouchy shoulder bag. Made famous by Gucci's Jackie bag." },
                    { id: 's8', name: 'Bucket Bag', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80', description: 'Rounded base with drawstring cinched opening.' },
                    { id: 's9', name: 'Canteen Bag', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80', description: 'Stiff, rounded-shaped bag named after the traditional water canteen.' },
                    { id: 's10', name: 'Fringe Bag', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&q=80', description: 'Iconic 70s bohemian design with eye-catching leather fringing.' },
                    { id: 's11', name: 'Sling Backpack', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80', description: 'Single-strapped backpack worn on one shoulder.' },
                    { id: 's12', name: 'Accordion Bag', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80', description: 'Handbag with a compartment that folds open like accordion bellows.' },
                ],
            },
        ],
    },
    {
        id: '3', name: 'Tote',
        image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=100&q=80',
        groups: [
            {
                title: 'Tote & Shopper Bags',
                items: [
                    { id: 't1', name: 'Classic Tote', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80', description: 'Large bag with an open-top compartment and parallel double top handles.' },
                    { id: 't2', name: 'Shopper Bag', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80', description: 'Rectangular tote suitable for shopping.' },
                    { id: 't3', name: 'Beach Bag', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80', description: 'Large bag designed for carrying beach essentials.' },
                    { id: 't4', name: 'Basket Bag', image: 'https://images.unsplash.com/photo-1575032617751-6ddec2089882?w=400&q=80', description: 'Typically woven bag that adds a bohemian flair.' },
                    { id: 't5', name: 'Ruffle Tote', image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&q=80', description: "Tote with decorative ruffles. Prada's Gaufre Tote is iconic." },
                    { id: 't6', name: 'Fringe Tote', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80', description: 'Open-top tote with fringe detailing.' },
                ],
            },
        ],
    },
    {
        id: '4', name: 'Purse',
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=100&q=80',
        groups: [
            {
                title: 'Purses & Small Bags',
                items: [
                    { id: 'p1', name: 'Classic Purse', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80', description: "General term for a small bag. A staple in every woman's wardrobe." },
                    { id: 'p2', name: 'Coin Purse', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&q=80', description: 'Small pouch specifically designed for holding coins.' },
                    { id: 'p3', name: 'Clasp Purse', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80', description: 'Purse with a clasp closure, often with a vintage design.' },
                    { id: 'p4', name: 'Kiss Lock', image: 'https://images.unsplash.com/photo-1575032617751-6ddec2089882?w=400&q=80', description: 'Handbag fastened by a kiss lock clasp.' },
                    { id: 'p5', name: 'Pouch', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80', description: 'Simple, soft bag without rigid structure.' },
                    { id: 'p6', name: 'Bracelet Bag', image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&q=80', description: 'Unique design featuring a bracelet-like handle.' },
                ],
            },
        ],
    },
    {
        id: '5', name: 'Luxury',
        image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=100&q=80',
        groups: [
            {
                title: 'Luxury Collection',
                items: [
                    { id: 'l1', name: 'Half Moon Bag', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80', description: 'Handbag with two rounded corners. Iconic from Louis Vuitton.' },
                    { id: 'l2', name: 'Hat Box Bag', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80', description: 'Round bag resembling a hat box, adding a vintage vibe.' },
                    { id: 'l3', name: 'Knot Bag', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&q=80', description: 'Bag with a distinctive knot design.' },
                    { id: 'l4', name: 'Bermuda Bag', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80', description: 'Casual, slouchy bag perfect for summer outings.' },
                    { id: 'l5', name: 'Muff Bag', image: 'https://images.unsplash.com/photo-1575032617751-6ddec2089882?w=400&q=80', description: 'Cozy bag worn around the waist or carried like a muff.' },
                    { id: 'l6', name: 'Haversack', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80', description: 'Simple, practical bag for carrying essentials.' },
                ],
            },
        ],
    },
    {
        id: '6', name: 'New',
        image: 'https://images.unsplash.com/photo-1575032617751-6ddec2089882?w=100&q=80',
        groups: [
            {
                title: 'New Arrivals',
                items: [
                    { id: 'n1', name: 'Brown Leather Tote', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80', description: 'Elegant brown leather tote bag perfect for work and shopping.' },
                    { id: 'n2', name: 'Blue Crossbody', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80', description: 'Stylish blue crossbody bag with adjustable strap.' },
                    { id: 'n3', name: 'Pink Shoulder Bag', image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&q=80', description: 'Chic pink shoulder bag for any occasion.' },
                    { id: 'n4', name: 'Beige Luxury Tote', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80', description: 'Premium beige luxury tote with suede interior.' },
                ],
            },
        ],
    },
];

// ── Animated sidebar item ──────────────────────────────────────
function SidebarItem({ cat, isActive, onPress }: { cat: Category; isActive: boolean; onPress: () => void }) {
    const scale = useSharedValue(1);
    const progress = useSharedValue(isActive ? 1 : 0);

    React.useEffect(() => {
        progress.value = withTiming(isActive ? 1 : 0, { duration: 250, easing: Easing.out(Easing.cubic) });
    }, [isActive]);

    const containerStyle = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(progress.value, [0, 1], ['transparent', ACTIVE_BG]),
        transform: [{ scale: scale.value }],
    }));

    const iconBgStyle = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(progress.value, [0, 1], ['#F5E6EA', ROSE]),
    }));

    const indicatorStyle = useAnimatedStyle(() => ({
        opacity: withTiming(isActive ? 1 : 0, { duration: 200 }),
        transform: [{ scaleY: withSpring(isActive ? 1 : 0.3, { damping: 14, stiffness: 180 }) }],
    }));

    return (
        <TouchableOpacity
            activeOpacity={0.85}
            onPress={onPress}
            onPressIn={() => { scale.value = withSpring(0.93, { damping: 12 }); }}
            onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
        >
            <Animated.View style={[styles.sidebarItem, containerStyle]}>
                <Animated.View style={[styles.activeIndicator, indicatorStyle]} />
                <Animated.View style={[styles.iconContainer, iconBgStyle]}>
                    <Ionicons name={CAT_ICONS[cat.id] ?? 'bag-outline'} size={20} color={isActive ? '#fff' : ROSE} />
                </Animated.View>
                <Text style={[styles.sidebarLabel, isActive && styles.sidebarLabelActive]} numberOfLines={2}>
                    {cat.name}
                </Text>
            </Animated.View>
        </TouchableOpacity>
    );
}

// ── Sub-item card — tall portrait card ────────────────────────
function SubItemCard({ item, index, onPress }: { item: SubCategory; index: number; onPress: () => void }) {
    const scale = useSharedValue(1);
    const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    return (
        <Animated.View
            entering={FadeInDown.delay(index * 50).springify().damping(18)}
            style={[styles.subItem, anim]}
        >
            <TouchableOpacity
                activeOpacity={0.92}
                onPress={onPress}
                onPressIn={() => { scale.value = withSpring(0.95, { damping: 12 }); }}
                onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
            >
                <View style={styles.subImgWrapper}>
                    <Image source={{ uri: item.image }} style={styles.subImage} resizeMode="cover" />
                    {/* Subtle gradient overlay */}
                    <View style={styles.subImgOverlay} />
                    {/* Quick-add button */}
                    <TouchableOpacity
                        style={styles.subAddBtn}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            onPress();
                        }}
                    >
                        <Ionicons name="add" size={14} color="#fff" />
                    </TouchableOpacity>
                </View>
                <Text style={styles.subLabel} numberOfLines={2}>{item.name}</Text>
            </TouchableOpacity>
        </Animated.View>
    );
}

// ── Main screen ────────────────────────────────────────────────
export default function CategoriesScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [activeId, setActiveId] = useState('1');
    const [search, setSearch] = useState('');

    const active = CATEGORIES.find(c => c.id === activeId)!;
    const totalItems = active.groups.reduce((n, g) => n + g.items.length, 0);

    const filteredGroups = active.groups
        .map(g => ({ ...g, items: g.items.filter(i => i.name.toLowerCase().includes(search.toLowerCase())) }))
        .filter(g => g.items.length > 0);

    const handleSubItemPress = useCallback((item: SubCategory) => {
        Haptics.selectionAsync();
        router.push({
            pathname: '/product-details',
            params: {
                product: JSON.stringify({
                    id: item.id, name: item.name,
                    price: Math.floor(Math.random() * 900) + 300,
                    image: item.image, description: item.description,
                    rating: (4 + Math.random()).toFixed(1),
                }),
            },
        });
    }, [router]);

    function handleCategoryChange(id: string) {
        Haptics.selectionAsync();
        setActiveId(id);
        setSearch('');
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>

            {/* ── Search bar ── */}
            <View style={styles.searchWrapper}>
                <View style={styles.searchBar}>
                    <Ionicons name="search-outline" size={17} color="#C4A0AE" style={{ marginRight: 8 }} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search styles…"
                        placeholderTextColor="#C4A0AE"
                        value={search}
                        onChangeText={setSearch}
                    />
                    {search.length > 0 && (
                        <TouchableOpacity onPress={() => setSearch('')}>
                            <Ionicons name="close-circle" size={17} color="#C4A0AE" />
                        </TouchableOpacity>
                    )}
                </View>
                <TouchableOpacity style={styles.filterBtn}>
                    <Ionicons name="options-outline" size={19} color={ROSE} />
                </TouchableOpacity>
            </View>

            {/* ── Body ── */}
            <View style={styles.body}>

                {/* ── Sidebar ── */}
                <View style={styles.sidebarWrapper}>
                    <ScrollView style={styles.sidebar} showsVerticalScrollIndicator={false} contentContainerStyle={styles.sidebarContent}>
                        {CATEGORIES.map(cat => (
                            <SidebarItem key={cat.id} cat={cat} isActive={activeId === cat.id} onPress={() => handleCategoryChange(cat.id)} />
                        ))}
                    </ScrollView>
                </View>

                {/* ── Content ── */}
                <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={[styles.contentInner, { paddingBottom: insets.bottom + 90 }]}>

                    {/* Category hero card */}
                    <Animated.View entering={FadeInRight.duration(300)} key={activeId} style={styles.heroCard}>
                        <Image source={{ uri: CAT_HEROES[activeId] }} style={styles.heroImage} resizeMode="cover" />
                        <View style={styles.heroOverlay} />
                        <View style={styles.heroContent}>
                            <View style={styles.heroBadge}>
                                <Ionicons name={CAT_ICONS[activeId] ?? 'bag-outline'} size={11} color="#fff" />
                                <Text style={styles.heroBadgeText}>{active.name}</Text>
                            </View>
                            <Text style={styles.heroTagline}>{CAT_TAGLINES[activeId]}</Text>
                            <Text style={styles.heroCount}>{totalItems} styles</Text>
                        </View>
                    </Animated.View>

                    {/* Groups */}
                    {filteredGroups.map((group, gi) => (
                        <View key={group.title} style={styles.group}>
                            {/* Group header */}
                            <View style={styles.groupHeader}>
                                <View style={styles.groupTitleRow}>
                                    <View style={styles.groupDot} />
                                    <Text style={styles.groupTitle}>{group.title}</Text>
                                </View>
                                <TouchableOpacity style={styles.seeAllBtn}>
                                    <Text style={styles.seeAllText}>See all</Text>
                                    <Ionicons name="chevron-forward" size={12} color={ROSE} />
                                </TouchableOpacity>
                            </View>

                            {/* 2-column grid */}
                            <View style={styles.subGrid}>
                                {group.items.map((item, idx) => (
                                    <SubItemCard
                                        key={item.id}
                                        item={item}
                                        index={gi * 12 + idx}
                                        onPress={() => handleSubItemPress(item)}
                                    />
                                ))}
                            </View>
                        </View>
                    ))}
                </ScrollView>
            </View>
        </View>
    );
}

// ── Styles ─────────────────────────────────────────────────────
const ITEM_W = (CONTENT_W - 12 * 3) / 2; // 2 cols, 12px gap + 12px padding each side

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: CONTENT_BG },

    // Search
    searchWrapper: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        paddingHorizontal: 16, paddingVertical: 10,
        backgroundColor: CONTENT_BG,
    },
    searchBar: {
        flex: 1, flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#fff', borderRadius: 50,
        paddingHorizontal: 14,
        paddingVertical: Platform.OS === 'ios' ? 11 : 8,
        shadowColor: '#C06080', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.10, shadowRadius: 8, elevation: 3,
    },
    searchInput: { flex: 1, fontSize: 13, color: DARK, letterSpacing: 0.2 },
    filterBtn: {
        width: 44, height: 44, borderRadius: 22,
        backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center',
        shadowColor: '#C06080', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.10, shadowRadius: 8, elevation: 3,
    },

    // Layout
    body: { flex: 1, flexDirection: 'row' },

    // Sidebar
    sidebarWrapper: {
        width: 80, backgroundColor: SIDEBAR_BG,
        shadowColor: '#C06080', shadowOffset: { width: 4, height: 0 },
        shadowOpacity: 0.07, shadowRadius: 12, elevation: 6, zIndex: 10,
    },
    sidebar: { flex: 1 },
    sidebarContent: { paddingVertical: 8, paddingHorizontal: 6, gap: 4 },
    sidebarItem: {
        alignItems: 'center', justifyContent: 'center',
        paddingVertical: 12, paddingHorizontal: 4,
        borderRadius: 16, marginVertical: 2,
        position: 'relative', overflow: 'hidden',
    },
    activeIndicator: {
        position: 'absolute', left: 0, top: '20%', bottom: '20%',
        width: 3, borderTopRightRadius: 4, borderBottomRightRadius: 4,
        backgroundColor: ROSE,
    },
    iconContainer: {
        width: 44, height: 44, borderRadius: 14,
        justifyContent: 'center', alignItems: 'center', marginBottom: 6,
        shadowColor: ROSE, shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.18, shadowRadius: 6, elevation: 3,
    },
    sidebarLabel: { fontSize: 10, color: MID, textAlign: 'center', lineHeight: 13, letterSpacing: 0.2 },
    sidebarLabelActive: { color: ROSE, fontWeight: '700' },

    // Content
    content: { flex: 1, backgroundColor: CONTENT_BG },
    contentInner: { padding: 12, gap: 12 },

    // Hero card
    heroCard: {
        height: 150,
        borderRadius: 22,
        overflow: 'hidden',
        shadowColor: ROSE,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 14,
        elevation: 6,
        marginBottom: 4,
    },
    heroImage: { ...StyleSheet.absoluteFillObject },
    heroOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(20, 5, 15, 0.48)',
    },
    heroContent: {
        flex: 1, padding: 16, justifyContent: 'flex-end',
    },
    heroBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(255,255,255,0.18)',
        borderRadius: 50, paddingHorizontal: 10, paddingVertical: 4,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
        marginBottom: 8,
    },
    heroBadgeText: { fontSize: 11, color: '#fff', fontWeight: '600', letterSpacing: 0.4 },
    heroTagline: { fontSize: 17, fontWeight: '800', color: '#fff', lineHeight: 22, marginBottom: 4 },
    heroCount: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },

    // Group card
    group: {
        backgroundColor: '#fff', borderRadius: 20,
        padding: 14,
        shadowColor: '#C06080', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07, shadowRadius: 10, elevation: 2,
    },
    groupHeader: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 14,
    },
    groupTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 },
    groupDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: ROSE_PALE },
    groupTitle: { fontSize: 13, fontWeight: '700', color: DARK, letterSpacing: 0.2, flexShrink: 1 },
    seeAllBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 2,
        paddingHorizontal: 9, paddingVertical: 4,
        backgroundColor: '#FFF0F4', borderRadius: 20,
    },
    seeAllText: { fontSize: 11, color: ROSE, fontWeight: '600' },

    // Sub-item 2-col grid
    subGrid: {
        flexDirection: 'row', flexWrap: 'wrap',
        gap: 10,
    },
    subItem: { width: ITEM_W },
    subImgWrapper: {
        width: '100%', height: ITEM_W * 1.15,
        borderRadius: 16, overflow: 'hidden',
        backgroundColor: '#F5E6EA',
        marginBottom: 7,
        shadowColor: ROSE,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.10,
        shadowRadius: 6,
        elevation: 3,
    },
    subImage: { width: '100%', height: '100%' },
    subImgOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.06)',
    },
    subAddBtn: {
        position: 'absolute', bottom: 8, right: 8,
        width: 26, height: 26, borderRadius: 13,
        backgroundColor: ROSE,
        justifyContent: 'center', alignItems: 'center',
        shadowColor: ROSE, shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.4, shadowRadius: 4, elevation: 4,
    },
    subLabel: {
        fontSize: 12, fontWeight: '600', color: DARK,
        textAlign: 'center', lineHeight: 16, letterSpacing: 0.1,
    },
});
