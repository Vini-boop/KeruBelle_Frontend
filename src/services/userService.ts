import { api } from './api';

export type DbUser = {
    id: number;
    googleId: string | null;
    fullName: string;
    email: string;
    profilePicture: string | null;
};

/** Upsert Google-authenticated user */
export async function upsertGoogleUser(params: {
    googleId: string;
    fullName: string;
    email: string;
    profilePicture: string | null;
}): Promise<DbUser> {
    return api.post<DbUser>('/api/users/google', params);
}

/** Register a new email/password user */
export async function registerEmailUser(params: {
    fullName: string;
    email: string;
    password: string;
}): Promise<DbUser> {
    return api.post<DbUser>('/api/users/register', params);
}

/** Sign in with email/password */
export async function signInEmailUser(params: {
    email: string;
    password: string;
}): Promise<DbUser> {
    return api.post<DbUser>('/api/users/login', params);
}

/** Get user stats (order count, wishlist count) */
export async function getUserStats(userId: number): Promise<{ orders: number; wishlist: number }> {
    return api.get<{ orders: number; wishlist: number }>(`/api/users/${userId}/stats`);
}
