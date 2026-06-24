import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../services/api';
import { useAuth } from '../store/AuthContext';

export default function OTPVerificationScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { email } = useLocalSearchParams<{ email: string }>();
    const { login } = useAuth();

    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [resendCooldown, setResendCooldown] = useState(0);

    useEffect(() => {
        if (resendCooldown > 0) {
            const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [resendCooldown]);

    async function handleVerify() {
        if (otp.length !== 6) {
            setError('Please enter the 6-digit code');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const res = await api.post<{ message: string, user: any, token: string }>('/api/auth/verify-otp', { email, otp });
            
            // Login user with the returned payload
            if (res.user && res.token) {
                // Pass token inside user object or configure api client
                await login({ ...res.user, token: res.token });
                router.replace('/(tabs)');
            } else {
                router.replace('/(auth)/login');
            }
        } catch (err: any) {
            setError(err.message || 'Verification failed. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    async function handleResend() {
        try {
            setError(null);
            setResendCooldown(60);
            await api.post('/api/auth/resend-verification', { email });
        } catch (err: any) {
            setError(err.message || 'Failed to resend code.');
        }
    }

    return (
        <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={[s.scroll, { paddingTop: insets.top + 16 }]} keyboardShouldPersistTaps="handled">
                <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={20} color="#d4547a" />
                </TouchableOpacity>

                <View style={s.titleRow}>
                    <Text style={s.title}>Verify Email</Text>
                    <View style={s.titleAccent} />
                </View>

                <Text style={s.subtitle}>
                    We sent a 6-digit verification code to {'\n'}
                    <Text style={{ fontWeight: '700', color: '#d4547a' }}>{email}</Text>
                </Text>

                {error && (
                    <View style={s.errorBox}>
                        <Ionicons name="alert-circle" size={16} color="#CC0000" />
                        <Text style={s.errorText}>{error}</Text>
                    </View>
                )}

                <View style={s.inputContainer}>
                    <TextInput
                        style={s.otpInput}
                        value={otp}
                        onChangeText={(t) => setOtp(t.replace(/[^0-9]/g, '').slice(0, 6))}
                        keyboardType="number-pad"
                        placeholder="••••••"
                        placeholderTextColor="#ccc"
                        maxLength={6}
                    />
                </View>

                <TouchableOpacity
                    style={[s.primaryBtn, (loading || otp.length !== 6) && s.primaryBtnDisabled]}
                    onPress={handleVerify}
                    disabled={loading || otp.length !== 6}
                >
                    {loading ? <ActivityIndicator color="#fff" /> : (
                        <View style={s.btnInner}>
                            <Text style={s.primaryBtnText}>Verify Account</Text>
                            <Ionicons name="checkmark-circle" size={18} color="#fff" />
                        </View>
                    )}
                </TouchableOpacity>

                <View style={s.resendContainer}>
                    <Text style={s.resendText}>Didn't receive the code? </Text>
                    <TouchableOpacity onPress={handleResend} disabled={resendCooldown > 0}>
                        <Text style={[s.resendLink, resendCooldown > 0 && s.resendDisabled]}>
                            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const s = StyleSheet.create({
    flex: { flex: 1, backgroundColor: '#fff' },
    scroll: { flexGrow: 1, paddingHorizontal: 28 },
    backBtn: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: '#F9F1F4',
        justifyContent: 'center', alignItems: 'center',
        marginBottom: 24,
    },
    titleRow: { marginBottom: 16, alignItems: 'center' },
    title: { fontSize: 28, fontWeight: '800', color: '#1a1a1a', textAlign: 'center' },
    titleAccent: { width: 48, height: 3, borderRadius: 2, backgroundColor: '#f2a7bc', marginTop: 8 },
    subtitle: { fontSize: 15, color: '#666', textAlign: 'center', marginBottom: 32, lineHeight: 22 },
    errorBox: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: '#FFF0F0', borderRadius: 12,
        padding: 12, marginBottom: 16,
        borderWidth: 1, borderColor: '#FFCCCC',
    },
    errorText: { fontSize: 13, color: '#CC0000', flex: 1 },
    inputContainer: { marginBottom: 32 },
    otpInput: {
        backgroundColor: '#F9F1F4', borderRadius: 14,
        paddingHorizontal: 20, height: 60,
        fontSize: 24, fontWeight: '700', letterSpacing: 8,
        textAlign: 'center', color: '#1a1a1a',
    },
    primaryBtn: {
        backgroundColor: '#d4547a', borderRadius: 50,
        paddingVertical: 16, alignItems: 'center',
        shadowColor: '#d4547a', shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
    },
    primaryBtnDisabled: { opacity: 0.6 },
    btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
    resendContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24, alignItems: 'center' },
    resendText: { fontSize: 14, color: '#666' },
    resendLink: { fontSize: 14, fontWeight: '700', color: '#d4547a' },
    resendDisabled: { color: '#bbb' },
});
