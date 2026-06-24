import React, { createContext, useState, useContext, useCallback, useRef } from 'react';
import { loadCart, upsertCartItem, removeCartItem, clearCartDb } from '../services/cartService';

export type CartProduct = {
    id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
};

type CartContextType = {
    cartItems: CartProduct[];
    addItem: (product: Omit<CartProduct, 'quantity'>) => void;
    decrementItem: (productId: string) => void;
    removeItem: (productId: string) => void;
    clearCart: () => void;
    /** Load cart from DB after login */
    syncCart: (userId: number) => Promise<void>;
    /** Clear in-memory cart on logout (DB rows are kept for next login) */
    resetCart: () => void;
};

export const CartContext = createContext<CartContextType>({
    cartItems: [],
    addItem: () => { },
    decrementItem: () => { },
    removeItem: () => { },
    clearCart: () => { },
    syncCart: async () => { },
    resetCart: () => { },
});

export function useCart() {
    return useContext(CartContext);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [cartItems, setCartItems] = useState<CartProduct[]>([]);
    // Keep userId in a ref so state-setter closures always see the latest value
    const userIdRef = useRef<number | null>(null);

    // ── Sync from DB after login ───────────────────────────────
    const syncCart = useCallback(async (uid: number) => {
        userIdRef.current = uid;
        try {
            const items = await loadCart(uid);
            setCartItems(items);
        } catch (e) {
            console.warn('Cart sync failed:', e);
        }
    }, []);

    // ── Reset in-memory cart on logout (preserves DB rows) ────
    const resetCart = useCallback(() => {
        userIdRef.current = null;
        setCartItems([]);
    }, []);

    // ── Add item ───────────────────────────────────────────────
    const addItem = useCallback((product: Omit<CartProduct, 'quantity'>) => {
        setCartItems(prev => {
            const existing = prev.find(i => i.id === product.id);
            const newQty = existing ? existing.quantity + 1 : 1;
            const updated = existing
                ? prev.map(i => i.id === product.id ? { ...i, quantity: newQty } : i)
                : [...prev, { ...product, quantity: 1 }];

            const uid = userIdRef.current;
            if (uid) upsertCartItem(uid, product.id, newQty).catch(console.warn);
            return updated;
        });
    }, []);

    // ── Decrement item ─────────────────────────────────────────
    const decrementItem = useCallback((productId: string) => {
        setCartItems(prev => {
            const existing = prev.find(i => i.id === productId);
            if (!existing) return prev;

            const uid = userIdRef.current;
            if (existing.quantity === 1) {
                if (uid) removeCartItem(uid, productId).catch(console.warn);
                return prev.filter(i => i.id !== productId);
            }

            const newQty = existing.quantity - 1;
            if (uid) upsertCartItem(uid, productId, newQty).catch(console.warn);
            return prev.map(i => i.id === productId ? { ...i, quantity: newQty } : i);
        });
    }, []);

    // ── Remove item ────────────────────────────────────────────
    const removeItem = useCallback((productId: string) => {
        setCartItems(prev => prev.filter(i => i.id !== productId));
        const uid = userIdRef.current;
        if (uid) removeCartItem(uid, productId).catch(console.warn);
    }, []);

    // ── Clear cart (removes from DB too) ──────────────────────
    const clearCart = useCallback(() => {
        const uid = userIdRef.current;
        setCartItems([]);
        if (uid) clearCartDb(uid).catch(console.warn);
    }, []);

    return (
        <CartContext.Provider value={{ cartItems, addItem, decrementItem, removeItem, clearCart, syncCart, resetCart }}>
            {children}
        </CartContext.Provider>
    );
}
