import React, { useEffect, useState } from 'react';
import {
    View, Text, Image, StyleSheet,
    ScrollView, TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    useSharedValue, useAnimatedStyle,
    withSpring, FadeInDown,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../src/store/AuthContext';
import { useCart } from '../../src/store/CartContext';
import { getUserStats } from '../../src/services/userService';

// ── Palette ────────────────────────────────────────────────────
const ROSE = '#d4547a';
const PRIMARY = '#f2a7bc';
const BG = '#FAF7F8';
const DARK = '#1E1E1E';
const MID = '#888';

// ── Order statuses ─────────────────────────────────────────────
const ORDER_STATUSES = [
    { id: '1', label: 'Unpaid', icon: 'card-outline' as const, color: '#FF7043' },
    { id: '2', label: 'To Ship', icon: 'cube-outline' as const, color: '#5CB85C' },
    { id: '3', label: 'Shipped', icon: 'car-outline' as const, color: '#2196F3' },
    { id: '4', label: 'Review', icon: 'star-outline' as const, color: '#FFA500' },
    { id: '5', label: 'Refund', icon: 'refresh-outline' as const, color: ROSE },
];

// ── Settings menu rows ─────────────────────────────────────────
const SETTINGS_ROWS = [
    { id: '1', label: 'Address Book', icon: 'location-outline' as const, color: '#5CB85C' },
    { id: '2', label: 'My Reviews', icon: 'chatbubble-outline' as const, color: '#2196F3' },
    { id: '3', label: 'Wishlist', icon: 'heart-outline' as const, color: ROSE },
    { id: '4', label: 'Notifications', icon: 'notifications-outline' as const, color: '#FF7043' },
    { id: '5', label: 'Privacy Policy', icon: 'shield-outline' as const, color: '#9C27B0' },
    { id: '6', label: 'Help & FAQ', icon: 'help-circle-outline' as const, color: '#FFA500' },
];

// ── Pressable row ──────────────────────────────────────────────
function PressRow({ label, icon, color, showDivider = true, onPress }: {
    label: string;
    icon: React.ComponentProps<typeof Ionicons>['name'];
    color: string;
    showDivider?: boolean;
    onPress?: () => void;
}) {
    const scale = useSharedValue(1);
    const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    return (
        <>
            <Animated.View style={anim}>
                <TouchableOpacity
                    style={s.settingsRow}
                    activeOpacity={0.85}
                    onPress={onPress}
                    onPressIn={() => { scale.value = withSpring(0.98, { damping: 12 }); }}
                    onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
                >
                    <View style={[s.settingsIcon, { backgroundColor: color + '20' }]}>
                        <Ionicons name={icon} size={19} color={color} />
                    </View>
                    <Text style={s.settingsLabel}>{label}</Text>
                    <Ionicons name="chevron-forward" size={16} color="#ccc" />
                </TouchableOpacity>
            </Animated.View>
            {showDivider && <View style={s.rowDivider} />}
        </>
    );
}

// ── Main screen ────────────────────────────────────────────────
export default function AccountScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { user, logout } = useAuth();
    const { cartItems } = useCart();

    const [stats, setStats] = useState({ orders: 0, wishlist: 0 });

    useEffect(() => {
        if (user?.id) {
            getUserStats(user.id)
                .then(setStats)
                .catch(e => console.warn('Stats fetch failed:', e));
        }
    }, [user?.id]);

    const cartCount = cartItems.reduce((n, i) => n + i.quantity, 0);

    async function handleLogout() {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        await logout();
        router.replace('/(auth)/login');
    }

    const initial = user?.fullName?.charAt(0).toUpperCase() ?? '?';

    return (
        <ScrollView
            style={s.container}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
        >
            {/* ── Hero header ── */}
            <View style={[s.hero, { paddingTop: insets.top + 12 }]}>
                {/* Background pattern overlay */}
                <View style={s.heroPattern} />

                {/* Top row: title + settings */}
                <View style={s.heroTopRow}>
                    <Text style={s.heroTitle}>My Account</Text>
                    <TouchableOpacity
                        style={s.settingsBtnTop}
                        onPress={() => Haptics.selectionAsync()}
                    >
                        <Ionicons name="settings-outline" size={20} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* Profile card floating inside hero */}
                <View style={s.profileCard}>
                    {/* Avatar */}
                    {user?.profilePicture ? (
                        <Image source={{ uri: user.profilePicture }} style={s.avatar} />
                    ) : (
                        <View style={s.avatarPlaceholder}>
                            <Text style={s.avatarInitial}>{initial}</Text>
                        </View>
                    )}

                    {/* Info */}
                    <View style={s.profileInfo}>
                        <Text style={s.userName}>{user?.fullName ?? 'Guest'}</Text>
                        <Text style={s.userEmail}>{user?.email ?? 'Not signed in'}</Text>
                        <View style={s.memberBadge}>
                            <Ionicons name="diamond-outline" size={11} color={ROSE} />
                            <Text style={s.memberText}>Premium Member</Text>
                        </View>
                    </View>

                    {/* Edit button */}
                    <TouchableOpacity style={s.editBtn} onPress={() => Haptics.selectionAsync()}>
                        <Ionicons name="pencil-outline" size={16} color={ROSE} />
                    </TouchableOpacity>
                </View>

                {/* Quick stats */}
                <View style={s.statsRow}>
                    {[
                        { label: 'Orders', value: String(stats.orders) },
                        { label: 'Cart', value: String(cartCount) },
                        { label: 'Wishlist', value: String(stats.wishlist) },
                        { label: 'Vouchers', value: '0' },
                    ].map((stat, i, arr) => (
                        <React.Fragment key={stat.label}>
                            <TouchableOpacity style={s.stat} onPress={() => Haptics.selectionAsync()}>
                                <Text style={s.statValue}>{stat.value}</Text>
                                <Text style={s.statLabel}>{stat.label}</Text>
                            </TouchableOpacity>
                            {i < arr.length - 1 && <View style={s.statDivider} />}
                        </React.Fragment>
                    ))}
                </View>
            </View>

            {/* ── My Orders ── */}
            <Animated.View entering={FadeInDown.delay(60).springify().damping(18)} style={s.card}>
                <View style={s.cardHeader}>
                    <Text style={s.cardTitle}>My Orders</Text>
                    <TouchableOpacity style={s.viewAllBtn} onPress={() => Haptics.selectionAsync()}>
                        <Text style={s.viewAllText}>View All</Text>
                        <Ionicons name="chevron-forward" size={13} color={ROSE} />
                    </TouchableOpacity>
                </View>
                <View style={s.orderRow}>
                    {ORDER_STATUSES.map(status => (
                        <TouchableOpacity
                            key={status.id}
                            style={s.orderItem}
                            onPress={() => Haptics.selectionAsync()}
                        >
                            <View style={[s.orderIconBox, { backgroundColor: status.color + '18' }]}>
                                <Ionicons name={status.icon} size={24} color={status.color} />
                            </View>
                            <Text style={s.orderLabel}>{status.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </Animated.View>

            {/* ── My Assets ── */}
            <Animated.View entering={FadeInDown.delay(120).springify().damping(18)} style={s.card}>
                <Text style={s.cardTitle}>My Assets</Text>
                <View style={s.assetsRow}>
                    <TouchableOpacity style={s.assetItem} onPress={() => Haptics.selectionAsync()}>
                        <Text style={s.assetValue}>KSh 0</Text>
                        <View style={s.assetLabelRow}>
                            <Text style={s.assetLabel}>Wallet</Text>
                            <Ionicons name="eye-off-outline" size={12} color="#bbb" />
                        </View>
                    </TouchableOpacity>
                    <View style={s.assetVDivider} />
                    <TouchableOpacity style={s.assetItem} onPress={() => Haptics.selectionAsync()}>
                        <Text style={[s.assetValue, { color: ROSE }]}>0</Text>
                        <Text style={s.assetLabel}>Vouchers</Text>
                    </TouchableOpacity>
                    <View style={s.assetVDivider} />
                    <TouchableOpacity style={s.assetItem} onPress={() => Haptics.selectionAsync()}>
                        <Text style={[s.assetValue, { color: ROSE }]}>0</Text>
                        <Text style={s.assetLabel}>Coins</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>

            {/* ── Quick actions ── */}
            <Animated.View entering={FadeInDown.delay(160).springify().damping(18)} style={s.card}>
                <Text style={[s.cardTitle, { marginBottom: 14 }]}>Quick Actions</Text>
                <View style={s.quickGrid}>
                    {[
                        { label: 'Wishlist', icon: 'heart-outline' as const, color: ROSE },
                        { label: 'Followed\nStores', icon: 'storefront-outline' as const, color: '#2196F3' },
                        { label: 'Recently\nViewed', icon: 'time-outline' as const, color: '#FF7043' },
                        { label: 'Track\nOrder', icon: 'location-outline' as const, color: '#5CB85C' },
                    ].map(q => (
                        <TouchableOpacity
                            key={q.label}
                            style={s.quickItem}
                            onPress={() => Haptics.selectionAsync()}
                            activeOpacity={0.8}
                        >
                            <View style={[s.quickIconBox, { backgroundColor: q.color + '18' }]}>
                                <Ionicons name={q.icon} size={22} color={q.color} />
                            </View>
                            <Text style={s.quickLabel}>{q.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </Animated.View>

            {/* ── Settings rows ── */}
            <Animated.View entering={FadeInDown.delay(200).springify().damping(18)} style={s.card}>
                <Text style={[s.cardTitle, { marginBottom: 4 }]}>Settings</Text>
                {SETTINGS_ROWS.map((row, i) => (
                    <PressRow
                        key={row.id}
                        label={row.label}
                        icon={row.icon}
                        color={row.color}
                        showDivider={i < SETTINGS_ROWS.length - 1}
                        onPress={() => Haptics.selectionAsync()}
                    />
                ))}
            </Animated.View>

            {/* ── Logout ── */}
            <Animated.View entering={FadeInDown.delay(240).springify().damping(18)} style={s.logoutWrapper}>
                <TouchableOpacity style={s.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
                    <View style={s.logoutIconBox}>
                        <Ionicons name="log-out-outline" size={20} color={ROSE} />
                    </View>
                    <Text style={s.logoutText}>Log Out</Text>
                    <Ionicons name="chevron-forward" size={16} color="#ccc" />
                </TouchableOpacity>
            </Animated.View>

            {/* App version */}
            <Text style={s.version}>KeruBelle v1.0.0</Text>
        </ScrollView>
    );
}

// ── Styles ─────────────────────────────────────────────────────
const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: BG },

    // Hero
    hero: {
        backgroundColor: ROSE,
        paddingHorizontal: 16,
        paddingBottom: 0,
        overflow: 'hidden',
    },
    heroPattern: {
        position: 'absolute',
        top: -60, right: -60,
        width: 220, height: 220,
        borderRadius: 110,
        backgroundColor: 'rgba(255,255,255,0.07)',
    },
    heroTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    heroTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },
    settingsBtnTop: {
        width: 38, height: 38, borderRadius: 19,
        backgroundColor: 'rgba(255,255,255,0.18)',
        justifyContent: 'center', alignItems: 'center',
    },

    // Profile card
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 20,
        padding: 14,
        marginBottom: 16,
    },
    avatar: {
        width: 64, height: 64, borderRadius: 32,
        borderWidth: 2.5, borderColor: '#fff',
    },
    avatarPlaceholder: {
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: PRIMARY,
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 2.5, borderColor: '#fff',
    },
    avatarInitial: { fontSize: 26, fontWeight: '800', color: '#fff' },
    profileInfo: { flex: 1 },
    userName: { fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: 0.2 },
    userEmail: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
    memberBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        marginTop: 6, alignSelf: 'flex-start',
        backgroundColor: 'rgba(255,255,255,0.22)',
        borderRadius: 50, paddingHorizontal: 9, paddingVertical: 3,
    },
    memberText: { fontSize: 11, color: '#fff', fontWeight: '600' },
    editBtn: {
        width: 34, height: 34, borderRadius: 17,
        backgroundColor: '#fff',
        justifyContent: 'center', alignItems: 'center',
    },

    // Stats
    statsRow: {
        flexDirection: 'row',
        backgroundColor: 'rgba(0,0,0,0.14)',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        paddingVertical: 14,
    },
    stat: { flex: 1, alignItems: 'center', gap: 3 },
    statValue: { fontSize: 18, fontWeight: '800', color: '#fff' },
    statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: '500' },
    statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.25)', marginVertical: 4 },

    // Cards
    card: {
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginTop: 12,
        borderRadius: 20,
        padding: 16,
        shadowColor: '#C06080',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 16,
    },
    cardTitle: { fontSize: 16, fontWeight: '800', color: DARK },
    viewAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    viewAllText: { fontSize: 13, color: ROSE, fontWeight: '600' },

    // Orders
    orderRow: { flexDirection: 'row', justifyContent: 'space-between' },
    orderItem: { alignItems: 'center', flex: 1, gap: 8 },
    orderIconBox: {
        width: 50, height: 50, borderRadius: 16,
        justifyContent: 'center', alignItems: 'center',
    },
    orderLabel: { fontSize: 11, color: MID, textAlign: 'center', lineHeight: 15, fontWeight: '500' },

    // Assets
    assetsRow: { flexDirection: 'row', marginTop: 14 },
    assetItem: { flex: 1, alignItems: 'center', gap: 5 },
    assetValue: { fontSize: 20, fontWeight: '800', color: DARK },
    assetLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    assetLabel: { fontSize: 12, color: MID },
    assetVDivider: { width: 1, backgroundColor: '#F0E0E5', marginVertical: 4 },

    // Quick actions grid
    quickGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    quickItem: { alignItems: 'center', flex: 1, gap: 8 },
    quickIconBox: {
        width: 52, height: 52, borderRadius: 16,
        justifyContent: 'center', alignItems: 'center',
    },
    quickLabel: {
        fontSize: 11, color: MID, textAlign: 'center',
        lineHeight: 15, fontWeight: '500',
    },

    // Settings rows
    settingsRow: {
        flexDirection: 'row', alignItems: 'center',
        gap: 14, paddingVertical: 13,
    },
    settingsIcon: {
        width: 38, height: 38, borderRadius: 12,
        justifyContent: 'center', alignItems: 'center',
    },
    settingsLabel: { flex: 1, fontSize: 15, fontWeight: '500', color: DARK },
    rowDivider: { height: 1, backgroundColor: '#F5EEF0', marginLeft: 52 },

    // Logout
    logoutWrapper: { marginHorizontal: 16, marginTop: 12 },
    logoutBtn: {
        flexDirection: 'row', alignItems: 'center',
        gap: 14, backgroundColor: '#fff',
        borderRadius: 20, padding: 16,
        borderWidth: 1.5, borderColor: '#FFE0E8',
        shadowColor: ROSE,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 2,
    },
    logoutIconBox: {
        width: 38, height: 38, borderRadius: 12,
        backgroundColor: '#FFE5EC',
        justifyContent: 'center', alignItems: 'center',
    },
    logoutText: { flex: 1, fontSize: 15, fontWeight: '700', color: ROSE },

    // Version
    version: {
        textAlign: 'center', fontSize: 12,
        color: '#ccc', marginTop: 20,
        letterSpacing: 0.5,
    },
});
