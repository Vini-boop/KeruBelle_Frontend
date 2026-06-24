import { api } from './api';
import type { CartProduct } from '../store/CartContext';

export type OrderItem = {
    id: number;
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
};

export type Order = {
    id: number;
    status: string;
    subtotal: number;
    shipping: number;
    total: number;
    createdAt: string;
    items: OrderItem[];
};

/** Create an order from the current cart */
export async function createOrder(userId: number, cartItems: CartProduct[]): Promise<Order> {
    return api.post<Order>('/api/orders', { userId, cartItems });
}

/** Get all orders for a user */
export async function getUserOrders(userId: number): Promise<Order[]> {
    return api.get<Order[]>(`/api/orders/${userId}`);
}
