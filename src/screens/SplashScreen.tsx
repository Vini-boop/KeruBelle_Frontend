import React, { useEffect, useRef } from 'react';
import { View, Image, StyleSheet, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../store/AuthContext';

const PINK_BG = '#f2a7bc';
const ROSE_CIRCLE = '#d4547a';
const ROSE_TEXT = '#c0395f';
const SUBTITLE_COLOR = '#a05070';

export default function SplashScreen() {
    const router = useRouter();
    const { sessionReady } = useAuth();

    const logoOpacity = useRef(new Animated.Value(0)).current;
    const logoScale = useRef(new Animated.Value(0.75)).current;
    const subtitleOpacity = useRef(new Animated.Value(0)).current;
    const hasNavigated = useRef(false);

    // ── Run logo animation immediately ─────────────────────────
    useEffect(() => {
        Animated.sequence([
            Animated.parallel([
                Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
                Animated.spring(logoScale, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
            ]),
            Animated.timing(subtitleOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        ]).start();
    }, []);

    // ── Navigate once session is restored AND min splash time passed ──
    useEffect(() => {
        if (!sessionReady) return;           // wait for AsyncStorage restore
        if (hasNavigated.current) return;    // don't navigate twice

        // Minimum 2s splash so it doesn't flash
        const minDelay = 2000;
        const timer = setTimeout(() => {
            if (hasNavigated.current) return;
            hasNavigated.current = true;
            // Always go straight to home — no auth gate
            router.replace('/(tabs)' as any);
        }, minDelay);

        return () => clearTimeout(timer);
    }, [sessionReady]);

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Animated.View style={[
                    styles.iconCircle,
                    { opacity: logoOpacity, transform: [{ scale: logoScale }] },
                ]}>
                    <Image
                        source={require('../../assets/images/icon.png')}
                        style={styles.logoImage}
                        resizeMode="contain"
                    />
                </Animated.View>
                <Animated.Text style={[styles.brandName, { opacity: logoOpacity }]}>
                    KeruBelle
                </Animated.Text>
                <Animated.Text style={[styles.subtitle, { opacity: subtitleOpacity }]}>
                    Luxury Handbags
                </Animated.Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: PINK_BG },
    content: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
    iconCircle: {
        width: 130, height: 130, borderRadius: 65,
        backgroundColor: ROSE_CIRCLE,
        justifyContent: 'center', alignItems: 'center', marginBottom: 8,
    },
    logoImage: { width: 80, height: 80, tintColor: '#ffffff' },
    brandName: {
        fontSize: 40, fontWeight: '700', fontStyle: 'italic',
        color: ROSE_TEXT, letterSpacing: 1,
    },
    subtitle: {
        fontSize: 15, fontWeight: '400',
        color: SUBTITLE_COLOR, letterSpacing: 2,
    },
});
