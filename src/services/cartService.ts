import { api } from './api';
import type { CartProduct } from '../store/CartContext';

/** Load cart from backend for a user */
export async function loadCart(userId: number): Promise<CartProduct[]> {
    return api.get<CartProduct[]>(`/api/cart/${userId}`);
}

/** Upsert a cart item (add or update quantity) */
export async function upsertCartItem(userId: number, productId: string, quantity: number): Promise<void> {
    await api.put(`/api/cart/${userId}/item`, { productId, quantity });
}

/** Remove a single cart item */
export async function removeCartItem(userId: number, productId: string): Promise<void> {
    await api.delete(`/api/cart/${userId}/item/${productId}`);
}

/** Clear the entire cart for a user */
export async function clearCartDb(userId: number): Promise<void> {
    await api.delete(`/api/cart/${userId}`);
}
