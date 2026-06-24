import React from 'react';
import {
    View, Text, Image, StyleSheet,
    TouchableOpacity, Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { height } = Dimensions.get('window');
const ROSE = '#d4547a';
const ROSE_TEXT = '#c0395f';

export default function StartScreen() {
    const router = useRouter();

    return (
        <View style={s.container}>
            {/* Hero image fills the top section */}
            <View style={s.topSection}>
                <Image
                    source={require('../../assets/images/pink-handbags_1203-7829.png')}
                    style={s.heroImage}
                    resizeMode="cover"
                />
                {/* Dark gradient at the bottom for legibility */}
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.55)']}
                    style={s.heroGradient}
                />
            </View>

            {/* Bottom card */}
            <View style={s.card}>
                <Text style={s.brandName}>KeruBelle</Text>
                <Text style={s.sub}>
                    Luxury Bags at Your Fingertips
                </Text>

                {/* Create Account */}
                <TouchableOpacity
                    style={s.signUpBtn}
                    activeOpacity={0.85}
                    onPress={() => router.push('/(auth)/signup' as any)}
                >
                    <Text style={s.signUpText}>Create Account</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                </TouchableOpacity>

                {/* Log In */}
                <TouchableOpacity
                    style={s.loginBtn}
                    activeOpacity={0.85}
                    onPress={() => router.push('/(auth)/login' as any)}
                >
                    <Text style={s.loginText}>Log In</Text>
                </TouchableOpacity>

                <Text style={s.terms}>
                    By continuing, you agree to our{' '}
                    <Text style={s.link}>Terms</Text>
                    {' '}&amp;{' '}
                    <Text style={s.link}>Privacy Policy</Text>
                </Text>
            </View>
        </View>
    );
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1a1a1a' },

    topSection: { flex: 1, overflow: 'hidden' },
    heroImage: { width: '100%', height: '100%' },
    heroGradient: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: '60%',
    },

    brandName: {
        fontSize: 44, fontWeight: '800', fontStyle: 'italic',
        color: '#d4547a', letterSpacing: 1, marginBottom: 6,
    },

    card: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 36, borderTopRightRadius: 36,
        paddingHorizontal: 32, paddingTop: 36, paddingBottom: 44,
        alignItems: 'center', minHeight: height * 0.42,
    },
    sub: {
        fontSize: 14, color: '#999', textAlign: 'center',
        lineHeight: 21, marginBottom: 32,
    },
    signUpBtn: {
        width: '100%', backgroundColor: ROSE,
        borderRadius: 50, paddingVertical: 16,
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'center', gap: 8,
        marginBottom: 12,
        shadowColor: ROSE, shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
    },
    signUpText: { fontSize: 16, fontWeight: '700', color: '#fff' },
    loginBtn: {
        width: '100%', borderRadius: 50, paddingVertical: 15,
        alignItems: 'center', borderWidth: 1.5, borderColor: '#e0e0e0',
        marginBottom: 24, backgroundColor: '#fff',
    },
    loginText: { fontSize: 16, fontWeight: '600', color: '#1a1a1a' },
    terms: { fontSize: 12, color: '#bbb', textAlign: 'center', lineHeight: 18 },
    link: { color: ROSE_TEXT, fontWeight: '600' },
});
