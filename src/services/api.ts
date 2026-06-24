/**
 * Central API client — all requests go through here.
 * On web (browser), uses localhost:3001.
 * On mobile (Expo Go), uses the machine IP from EXPO_PUBLIC_API_URL.
 */
import { Platform } from 'react-native';

const BASE_URL = Platform.OS === 'web'
    ? 'http://localhost:3001'
    : (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001');

// Fail fast — 8 seconds max. Without this, fetch on React Native can hang
// for 60+ seconds when the server is unreachable, stalling the loading state.
const TIMEOUT_MS = 8000;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
    const url = `${BASE_URL}${path}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
        const res = await fetch(url, {
            headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) },
            signal: controller.signal,
            ...options,
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data?.error ?? `Request failed: ${res.status}`);
        }
        return data as T;
    } catch (err: any) {
        if (err?.name === 'AbortError') {
            throw new Error('Request timed out. Check your network or server.');
        }
        throw err;
    } finally {
        clearTimeout(timer);
    }
}

export const api = {
    get: <T>(path: string) => request<T>(path),
    post: <T>(path: string, body: unknown) =>
        request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
    put: <T>(path: string, body: unknown) =>
        request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
    delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
