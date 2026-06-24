import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Button from '../components/Button';
import { useAuth } from '../store/AuthContext';

export default function AccountScreen() {
    const { user, logout } = useAuth();

    return (
        <View style={styles.container}>
            <Text style={styles.name}>{user?.fullName ?? 'Guest'}</Text>
            <Text style={styles.email}>{user?.email ?? ''}</Text>
            <Button title="Logout" onPress={logout} style={styles.logout} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' },
    name: { fontSize: 22, fontWeight: '700' },
    email: { fontSize: 14, color: '#666', marginTop: 4 },
    logout: { marginTop: 24 },
});
