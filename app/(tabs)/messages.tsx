import React, { useState, useRef } from 'react';
import {
    View, Text, StyleSheet, ScrollView,
    TouchableOpacity, FlatList, TextInput,
    KeyboardAvoidingView, Platform, Modal,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    useSharedValue, useAnimatedStyle,
    withSpring, withTiming, FadeInDown,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

// ── Palette ────────────────────────────────────────────────────
const ROSE = '#d4547a';
const PRIMARY = '#f2a7bc';
const BG = '#FAF7F8';
const DARK = '#1E1E1E';
const MID = '#888';

// ── Service channel config ─────────────────────────────────────
type Channel = {
    id: string;
    label: string;
    sub?: string;
    iconName: keyof typeof Ionicons.glyphMap;
    iconBg: string;
    badge?: number;
};

const CHANNELS: Channel[] = [
    {
        id: 'chat',
        label: 'Contact Us With Chat',
        sub: 'Live support available',
        iconName: 'chatbubble-ellipses',
        iconBg: '#FF6B9D',
        badge: 1,
    },
    {
        id: 'order-query',
        label: 'Order Query',
        sub: 'Available 24 hours',
        iconName: 'headset',
        iconBg: '#FF8C69',
    },
    {
        id: 'system',
        label: 'System Message',
        sub: 'App notifications & alerts',
        iconName: 'notifications',
        iconBg: '#FFB347',
    },
    {
        id: 'order-updates',
        label: 'Order Updates',
        sub: 'Shipping & delivery status',
        iconName: 'cube',
        iconBg: '#5CB85C',
    },
    {
        id: 'promotions',
        label: 'Promotions',
        sub: 'Deals, offers & vouchers',
        iconName: 'pricetag',
        iconBg: '#FF7043',
    },
    {
        id: 'comments',
        label: 'Comments',
        sub: 'Reviews & feedback',
        iconName: 'chatbox',
        iconBg: '#E53935',
    },
];

// ── Chat message type ──────────────────────────────────────────
type Msg = { id: string; text: string; from: 'user' | 'support'; time: string };

const INITIAL_MSGS: Msg[] = [
    { id: '1', text: 'Hi! Welcome to KeruBelle Support 👜 How can we help you today?', from: 'support', time: '10:00 AM' },
];

const AUTO_REPLIES: Record<string, string> = {
    'chat': "Hi there! A support agent will be with you shortly. Average wait time is under 2 minutes 💕",
    'order-query': "Please share your order number and we'll look into it right away!",
    'system': "You're all caught up! No new system messages at this time.",
    'order-updates': "Your last order is on its way! Expected delivery in 2–3 business days 📦",
    'promotions': "🎉 You have 2 active vouchers! Use code BELLE20 for 20% off your next order.",
    'comments': "Thank you for your feedback! It helps us serve you better 🌸",
};

// ── Animated channel row ───────────────────────────────────────
function ChannelRow({ ch, index, onPress }: { ch: Channel; index: number; onPress: () => void }) {
    const scale = useSharedValue(1);
    const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    return (
        <Animated.View entering={FadeInDown.delay(index * 60).springify().damping(18)} style={anim}>
            <TouchableOpacity
                style={styles.channelRow}
                activeOpacity={0.85}
                onPress={onPress}
                onPressIn={() => { scale.value = withSpring(0.97, { damping: 12 }); }}
                onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
            >
                {/* Icon */}
                <View style={[styles.channelIcon, { backgroundColor: ch.iconBg }]}>
                    <Ionicons name={ch.iconName} size={20} color="#fff" />
                </View>

                {/* Text */}
                <View style={styles.channelText}>
                    <Text style={styles.channelLabel}>{ch.label}</Text>
                    {ch.sub && <Text style={styles.channelSub}>{ch.sub}</Text>}
                </View>

                {/* Badge + chevron */}
                <View style={styles.channelRight}>
                    {ch.badge ? (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{ch.badge}</Text>
                        </View>
                    ) : null}
                    <Ionicons name="chevron-forward" size={16} color="#ccc" />
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

// ── Chat modal ─────────────────────────────────────────────────
function ChatModal({ channel, visible, onClose }: { channel: Channel | null; visible: boolean; onClose: () => void }) {
    const insets = useSafeAreaInsets();
    const [messages, setMessages] = useState<Msg[]>(INITIAL_MSGS);
    const [input, setInput] = useState('');
    const listRef = useRef<FlatList>(null);

    function send() {
        if (!input.trim() || !channel) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        const userMsg: Msg = {
            id: Date.now().toString(),
            text: input.trim(),
            from: 'user',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(p => [...p, userMsg]);
        setInput('');

        setTimeout(() => {
            const reply: Msg = {
                id: (Date.now() + 1).toString(),
                text: AUTO_REPLIES[channel.id] ?? "Thanks for reaching out! We'll get back to you shortly 💕",
                from: 'support',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            setMessages(p => [...p, reply]);
            listRef.current?.scrollToEnd({ animated: true });
        }, 1000);
    }

    if (!channel) return null;

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
            <KeyboardAvoidingView
                style={[styles.chatContainer, { paddingTop: insets.top }]}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
                {/* Chat header */}
                <View style={styles.chatHeader}>
                    <TouchableOpacity style={styles.chatBackBtn} onPress={onClose}>
                        <Ionicons name="arrow-back" size={20} color={DARK} />
                    </TouchableOpacity>
                    <View style={[styles.chatAvatarCircle, { backgroundColor: channel.iconBg }]}>
                        <Ionicons name={channel.iconName} size={20} color="#fff" />
                    </View>
                    <View style={styles.chatHeaderText}>
                        <Text style={styles.chatHeaderTitle}>{channel.label}</Text>
                        <View style={styles.onlineRow}>
                            <View style={styles.onlineDot} />
                            <Text style={styles.chatHeaderSub}>Online · Replies in minutes</Text>
                        </View>
                    </View>
                </View>

                {/* Messages */}
                <FlatList
                    ref={listRef}
                    data={messages}
                    keyExtractor={m => m.id}
                    contentContainerStyle={styles.msgList}
                    onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
                    renderItem={({ item }) => (
                        <View style={[styles.bubble, item.from === 'user' ? styles.userBubble : styles.supportBubble]}>
                            <Text style={[styles.bubbleText, item.from === 'user' ? styles.userText : styles.supportText]}>
                                {item.text}
                            </Text>
                            <Text style={[styles.timeText, item.from === 'user' ? styles.timeUser : styles.timeSupport]}>
                                {item.time}
                            </Text>
                        </View>
                    )}
                />

                {/* Input bar */}
                <View style={[styles.inputBar, { paddingBottom: insets.bottom + 8 }]}>
                    <TouchableOpacity style={styles.attachBtn}>
                        <Ionicons name="attach-outline" size={22} color={MID} />
                    </TouchableOpacity>
                    <TextInput
                        style={styles.chatInput}
                        placeholder="Type a message…"
                        placeholderTextColor="#C4A0AE"
                        value={input}
                        onChangeText={setInput}
                        multiline
                        maxLength={500}
                    />
                    <TouchableOpacity
                        style={[styles.sendBtn, !input.trim() && styles.sendBtnOff]}
                        onPress={send}
                        disabled={!input.trim()}
                    >
                        <Ionicons name="send" size={18} color="#fff" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

// ── Main screen ────────────────────────────────────────────────
export default function MessagesScreen() {
    const insets = useSafeAreaInsets();
    const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
    const [chatOpen, setChatOpen] = useState(false);

    function openChannel(ch: Channel) {
        Haptics.selectionAsync();
        setActiveChannel(ch);
        setChatOpen(true);
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* ── Header ── */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Message Centre</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}>

                {/* ── Service channels card ── */}
                <Animated.View entering={FadeInDown.springify().damping(18)} style={styles.card}>
                    {CHANNELS.map((ch, i) => (
                        <React.Fragment key={ch.id}>
                            <ChannelRow ch={ch} index={i} onPress={() => openChannel(ch)} />
                            {i < CHANNELS.length - 1 && <View style={styles.divider} />}
                        </React.Fragment>
                    ))}
                </Animated.View>

                {/* ── Chats with sellers ── */}
                <Animated.View entering={FadeInDown.delay(200).springify().damping(18)}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Chats with Sellers</Text>
                    </View>

                    <View style={styles.card}>
                        <View style={styles.emptyChats}>
                            <View style={styles.emptyIconCircle}>
                                <Ionicons name="storefront-outline" size={32} color={ROSE} />
                            </View>
                            <Text style={styles.emptyTitle}>No seller chats yet</Text>
                            <Text style={styles.emptySub}>
                                You can view all your chats with sellers here once you start a conversation.
                            </Text>
                        </View>
                    </View>
                </Animated.View>

                {/* ── Notifications preview ── */}
                <Animated.View entering={FadeInDown.delay(300).springify().damping(18)}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Notifications</Text>
                        <TouchableOpacity>
                            <Text style={styles.seeAll}>See all</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.card}>
                        {[
                            { icon: 'cube-outline' as const, iconBg: '#5CB85C', title: 'Order Shipped', body: 'Your order #KB-2041 has been dispatched.', time: '2h ago' },
                            { icon: 'pricetag-outline' as const, iconBg: '#FF7043', title: 'New Promotion', body: 'Use BELLE20 for 20% off your next order!', time: '1d ago' },
                            { icon: 'star-outline' as const, iconBg: ROSE, title: 'Review Reminder', body: 'How was your Brown Leather Tote?', time: '3d ago' },
                        ].map((n, i, arr) => (
                            <React.Fragment key={n.title}>
                                <TouchableOpacity style={styles.notifRow} activeOpacity={0.8}>
                                    <View style={[styles.notifIcon, { backgroundColor: n.iconBg }]}>
                                        <Ionicons name={n.icon} size={18} color="#fff" />
                                    </View>
                                    <View style={styles.notifText}>
                                        <Text style={styles.notifTitle}>{n.title}</Text>
                                        <Text style={styles.notifBody} numberOfLines={1}>{n.body}</Text>
                                    </View>
                                    <Text style={styles.notifTime}>{n.time}</Text>
                                </TouchableOpacity>
                                {i < arr.length - 1 && <View style={styles.divider} />}
                            </React.Fragment>
                        ))}
                    </View>
                </Animated.View>
            </ScrollView>

            {/* ── Chat modal ── */}
            <ChatModal
                channel={activeChannel}
                visible={chatOpen}
                onClose={() => setChatOpen(false)}
            />
        </View>
    );
}

// ── Styles ─────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: BG },

    // Header
    header: {
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 16,
        backgroundColor: BG,
    },
    headerTitle: { fontSize: 26, fontWeight: '800', color: DARK, letterSpacing: 0.2 },

    // Card
    card: {
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginBottom: 8,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#C06080',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
    },

    // Channel row
    channelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        gap: 14,
    },
    channelIcon: {
        width: 44, height: 44,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    channelText: { flex: 1 },
    channelLabel: { fontSize: 15, fontWeight: '600', color: DARK },
    channelSub: { fontSize: 12, color: MID, marginTop: 2 },
    channelRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    badge: {
        width: 20, height: 20, borderRadius: 10,
        backgroundColor: ROSE,
        justifyContent: 'center', alignItems: 'center',
    },
    badgeText: { fontSize: 10, fontWeight: '800', color: '#fff' },

    divider: { height: 1, backgroundColor: '#F5EEF0', marginHorizontal: 16 },

    // Section header
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 10,
    },
    sectionTitle: { fontSize: 17, fontWeight: '800', color: DARK },
    seeAll: { fontSize: 13, color: ROSE, fontWeight: '600' },

    // Empty chats
    emptyChats: {
        alignItems: 'center',
        paddingVertical: 32,
        paddingHorizontal: 24,
    },
    emptyIconCircle: {
        width: 72, height: 72, borderRadius: 36,
        backgroundColor: '#FFE5EC',
        justifyContent: 'center', alignItems: 'center',
        marginBottom: 16,
    },
    emptyTitle: { fontSize: 16, fontWeight: '700', color: DARK, marginBottom: 8 },
    emptySub: { fontSize: 13, color: MID, textAlign: 'center', lineHeight: 20 },

    // Notification rows
    notifRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        gap: 12,
    },
    notifIcon: {
        width: 40, height: 40, borderRadius: 12,
        justifyContent: 'center', alignItems: 'center',
    },
    notifText: { flex: 1 },
    notifTitle: { fontSize: 14, fontWeight: '700', color: DARK },
    notifBody: { fontSize: 12, color: MID, marginTop: 2 },
    notifTime: { fontSize: 11, color: '#bbb' },

    // ── Chat modal ──
    chatContainer: { flex: 1, backgroundColor: BG },

    chatHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: '#fff',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#F5EEF0',
        shadowColor: '#C06080',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 8,
        elevation: 4,
    },
    chatBackBtn: {
        width: 38, height: 38, borderRadius: 19,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center', alignItems: 'center',
    },
    chatAvatarCircle: {
        width: 42, height: 42, borderRadius: 21,
        justifyContent: 'center', alignItems: 'center',
    },
    chatHeaderText: { flex: 1 },
    chatHeaderTitle: { fontSize: 15, fontWeight: '700', color: DARK },
    onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
    onlineDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#4CAF50' },
    chatHeaderSub: { fontSize: 12, color: MID },

    msgList: { padding: 16, gap: 8 },

    bubble: {
        maxWidth: '78%',
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 10,
        marginBottom: 4,
    },
    userBubble: {
        backgroundColor: ROSE,
        alignSelf: 'flex-end',
        borderBottomRightRadius: 5,
        shadowColor: ROSE,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 3,
    },
    supportBubble: {
        backgroundColor: '#fff',
        alignSelf: 'flex-start',
        borderBottomLeftRadius: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
    },
    bubbleText: { fontSize: 15, lineHeight: 22 },
    userText: { color: '#fff' },
    supportText: { color: DARK },
    timeText: { fontSize: 10, marginTop: 4, alignSelf: 'flex-end' },
    timeUser: { color: 'rgba(255,255,255,0.65)' },
    timeSupport: { color: '#bbb' },

    inputBar: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 8,
        paddingHorizontal: 12,
        paddingTop: 10,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#F5EEF0',
    },
    attachBtn: {
        width: 40, height: 40,
        justifyContent: 'center', alignItems: 'center',
    },
    chatInput: {
        flex: 1,
        backgroundColor: '#F8F0F3',
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: Platform.OS === 'ios' ? 10 : 8,
        fontSize: 15,
        color: DARK,
        maxHeight: 100,
    },
    sendBtn: {
        width: 42, height: 42, borderRadius: 21,
        backgroundColor: ROSE,
        justifyContent: 'center', alignItems: 'center',
        shadowColor: ROSE,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 4,
    },
    sendBtnOff: {
        backgroundColor: '#E0D0D5',
        shadowOpacity: 0,
        elevation: 0,
    },
});
