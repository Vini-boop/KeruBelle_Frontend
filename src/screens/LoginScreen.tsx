import React, { memo, useCallback, useEffect, useState } from 'react';
import {
    View, Text, Image, StyleSheet, TouchableOpacity,
    TextInput, ActivityIndicator,
    KeyboardAvoidingView, ScrollView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../store/AuthContext';
import { signInEmailUser, upsertGoogleUser } from '../services/userService';

WebBrowser.maybeCompleteAuthSession();

// ── Reusable field ─────────────────────────────────────────────
type FieldProps = {
    label: string;
    icon: React.ComponentProps<typeof Ionicons>['name'];
    placeholder: string;
    value: string;
    onChangeText: (v: string) => void;
    error?: string;
    secure?: boolean;
    showSecure?: boolean;
    onToggleSecure?: () => void;
    keyboardType?: 'default' | 'email-address';
    autoCapitalize?: 'none' | 'words';
    autoCorrect?: boolean;
    returnKeyType?: 'next' | 'done';
    showCheck?: boolean;
};

// memo + stable onChangeText (via useCallback at call site) means the
// TextInput is never re-mounted on keystrokes — focus stays rock-solid.
const Field = memo(function Field({
    label, icon, placeholder, value, onChangeText, error,
    secure, showSecure, onToggleSecure,
    keyboardType = 'default', autoCapitalize = 'none',
    autoCorrect = false, returnKeyType = 'next', showCheck,
}: FieldProps) {
    const [focused, setFocused] = useState(false);

    return (
        <View style={f.container}>
            <Text style={f.label}>{label}</Text>
            <View style={[f.row, focused && f.rowFocused, !!error && f.rowError]}>
                <Ionicons name={icon} size={18} color={focused ? '#d4547a' : '#bbb'} style={f.icon} />
                <TextInput
                    style={f.input}
                    placeholder={placeholder}
                    placeholderTextColor="#ccc"
                    value={value}
                    onChangeText={onChangeText}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    secureTextEntry={!!secure && !showSecure}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    autoCorrect={autoCorrect}
                    returnKeyType={returnKeyType}
                    underlineColorAndroid="transparent"
                />
                {onToggleSecure && (
                    <TouchableOpacity onPress={onToggleSecure} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <Ionicons name={showSecure ? 'eye-off-outline' : 'eye-outline'} size={18} color={focused ? '#d4547a' : '#bbb'} />
                    </TouchableOpacity>
                )}
                {showCheck && !error && (
                    <Ionicons name="checkmark-circle" size={16} color="#34C759" />
                )}
            </View>
            {!!error && (
                <View style={f.errorRow}>
                    <Ionicons name="alert-circle-outline" size={12} color="#FF4444" />
                    <Text style={f.errorText}>{error}</Text>
                </View>
            )}
        </View>
    );
});

const f = StyleSheet.create({
    container: { marginTop: 16 },
    label: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 7 },
    row: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#F9F1F4', borderRadius: 14,
        paddingHorizontal: 14, height: 52,
        borderWidth: 1.5, borderColor: 'transparent',
    },
    rowFocused: {
        borderColor: '#f2a7bc', backgroundColor: '#FEF5F8',
        shadowColor: '#f2a7bc', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15, shadowRadius: 6, elevation: 2,
    },
    rowError: { borderColor: '#FF6B6B', backgroundColor: '#FFF5F5' },
    icon: { marginRight: 10 },
    input: {
        flex: 1, fontSize: 15, color: '#1a1a1a',
        paddingVertical: 0, height: 52,
    },
    errorRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
    errorText: { fontSize: 12, color: '#FF4444' },
});

// ── Main screen ────────────────────────────────────────────────
export default function LoginScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { login, setLoading, loading } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

    const redirectUri = makeRedirectUri();
    const [request, response, promptAsync] = Google.useAuthRequest({
        clientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
        androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || undefined,
        redirectUri,
        scopes: ['openid', 'profile', 'email'],
        responseType: 'token',
    });

    useEffect(() => {
        if (response?.type === 'success') {
            const token =
                response.authentication?.accessToken ??
                (response.params as any)?.access_token ??
                '';
            if (token) handleGoogleSuccess(token);
            else setError('No access token received. Please try again.');
        } else if (response?.type === 'error') {
            const desc = (response.error as any)?.description ?? '';
            if (!desc.includes('access_denied')) {
                setError('Google sign-in failed. Please try again.');
            }
        }
    }, [response]);

    // ── Stable handlers — new reference only when deps change ─
    const handleEmailChange = useCallback((v: string) => {
        setEmail(v);
        setFieldErrors(p => ({ ...p, email: undefined }));
    }, []);

    const handlePasswordChange = useCallback((v: string) => {
        setPassword(v);
        setFieldErrors(p => ({ ...p, password: undefined }));
    }, []);

    const toggleShowPass = useCallback(() => setShowPass(p => !p), []);

    function validate() {
        const errs: { email?: string; password?: string } = {};
        if (!email.trim()) errs.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Enter a valid email';
        if (!password) errs.password = 'Password is required';
        setFieldErrors(errs);
        return Object.keys(errs).length === 0;
    }

    async function handleEmailLogin() {
        if (!validate()) return;
        try {
            setLoading(true); setError(null);
            const dbUser = await signInEmailUser({ email: email.trim().toLowerCase(), password });
            await login(dbUser);
        } catch (err: any) {
            setError(err?.message ?? 'Sign-in failed. Please try again.');
        } finally { setLoading(false); }
    }

    async function handleGoogleSuccess(accessToken: string) {
        try {
            setLoading(true); setError(null);
            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${accessToken}` } });
            if (!res.ok) throw new Error(`Google API error: ${res.status}`);
            const g = await res.json();
            const dbUser = await upsertGoogleUser({ googleId: g.sub, fullName: g.name ?? 'Unknown', email: g.email ?? '', profilePicture: g.picture ?? null });
            await login(dbUser);
        } catch (err: any) {
            setError(err?.message ?? 'Sign-in failed. Please try again.');
        } finally { setLoading(false); }
    }

    return (
        <KeyboardAvoidingView
            style={s.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView
                style={s.flex}
                contentContainerStyle={[s.scroll, { paddingTop: insets.top + 16 }]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={20} color="#d4547a" />
                </TouchableOpacity>

                <View style={s.titleRow}>
                    <Text style={s.title}>Log In</Text>
                    <View style={s.titleAccent} />
                </View>

                {error && (
                    <View style={s.errorBox}>
                        <Ionicons name="alert-circle" size={16} color="#CC0000" />
                        <Text style={s.errorText}>{error}</Text>
                    </View>
                )}

                <Field
                    label="Email address"
                    icon="mail-outline"
                    placeholder="you@example.com"
                    value={email}
                    onChangeText={handleEmailChange}
                    error={fieldErrors.email}
                    keyboardType="email-address"
                    returnKeyType="next"
                    showCheck={email.length > 0 && /\S+@\S+\.\S+/.test(email)}
                />

                <Field
                    label="Password"
                    icon="lock-closed-outline"
                    placeholder="Enter your password"
                    value={password}
                    onChangeText={handlePasswordChange}
                    error={fieldErrors.password}
                    secure
                    showSecure={showPass}
                    onToggleSecure={toggleShowPass}
                    returnKeyType="done"
                />

                <TouchableOpacity style={s.forgotRow} activeOpacity={0.7}>
                    <Text style={s.forgotText}>Forgot password?</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[s.primaryBtn, loading && s.primaryBtnDisabled]}
                    onPress={handleEmailLogin}
                    activeOpacity={0.85}
                    disabled={loading}
                >
                    {loading ? <ActivityIndicator color="#fff" /> : (
                        <View style={s.btnInner}>
                            <Text style={s.primaryBtnText}>Log In</Text>
                            <Ionicons name="arrow-forward" size={18} color="#fff" />
                        </View>
                    )}
                </TouchableOpacity>

                <View style={s.dividerRow}>
                    <View style={s.dividerLine} />
                    <Text style={s.dividerText}>or continue with</Text>
                    <View style={s.dividerLine} />
                </View>

                <TouchableOpacity
                    style={[s.googleBtn, (!request || loading) && s.googleBtnDisabled]}
                    onPress={() => { setError(null); promptAsync(); }}
                    activeOpacity={0.85}
                    disabled={!request || loading}
                >
                    <Image source={require('../../assets/images/google.png')} style={s.googleIcon} resizeMode="contain" />
                    <Text style={s.googleText}>Continue with Google</Text>
                </TouchableOpacity>

                <View style={[s.switchRow, { paddingBottom: insets.bottom + 24 }]}>
                    <Text style={s.switchText}>Don't have an account? </Text>
                    <TouchableOpacity onPress={() => router.replace('/(auth)/signup' as any)} activeOpacity={0.7}>
                        <Text style={s.switchLink}>Sign Up</Text>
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

    titleRow: { marginBottom: 28, alignItems: 'center' },
    title: { fontSize: 28, fontWeight: '800', color: '#1a1a1a', textAlign: 'center' },
    titleAccent: { width: 48, height: 3, borderRadius: 2, backgroundColor: '#f2a7bc', marginTop: 8 },

    errorBox: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: '#FFF0F0', borderRadius: 12,
        padding: 12, marginBottom: 8,
        borderWidth: 1, borderColor: '#FFCCCC',
    },
    errorText: { fontSize: 13, color: '#CC0000', flex: 1 },

    forgotRow: { alignSelf: 'flex-end', marginTop: 10, padding: 4 },
    forgotText: { fontSize: 13, color: '#d4547a', fontWeight: '600' },

    primaryBtn: {
        backgroundColor: '#d4547a', borderRadius: 50,
        paddingVertical: 16, alignItems: 'center', marginTop: 24,
        shadowColor: '#d4547a', shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
    },
    primaryBtnDisabled: { opacity: 0.6 },
    btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },

    dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 22, gap: 10 },
    dividerLine: { flex: 1, height: 1, backgroundColor: '#f0f0f0' },
    dividerText: { fontSize: 13, color: '#bbb', fontWeight: '500' },

    googleBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        borderWidth: 1.5, borderColor: '#e8e8e8', borderRadius: 50,
        paddingVertical: 14, gap: 10, backgroundColor: '#fff',
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
    },
    googleBtnDisabled: { opacity: 0.5 },
    googleIcon: { width: 22, height: 22 },
    googleText: { fontSize: 15, fontWeight: '600', color: '#1a1a1a' },

    switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 26, alignItems: 'center' },
    switchText: { fontSize: 14, color: '#999' },
    switchLink: { fontSize: 14, fontWeight: '700', color: '#d4547a' },
});
