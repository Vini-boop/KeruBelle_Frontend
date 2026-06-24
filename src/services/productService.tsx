import { api } from './api';

export type Product = {
    id: string;
    name: string;
    description: string;
    price: number;
    discountPrice?: number;
    image: string;
    category: string;
    tag: string | null;
    rating: number;
    reviews: number;
    inStock: boolean;
    newArrival: boolean;
    featured: boolean;
    bestSeller: boolean;
    limitedEdition: boolean;
};

/** Fetch all products (optionally filtered by category or search query) */
export async function getProducts(options?: { category?: string; search?: string }): Promise<Product[]> {
    const params = new URLSearchParams();
    if (options?.category && options.category !== 'All') params.set('category', options.category);
    if (options?.search) params.set('search', options.search);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return api.get<Product[]>(`/api/products${qs}`);
}

/** Fetch single product by ID */
export async function getProductById(id: string): Promise<Product | null> {
    try {
        return await api.get<Product>(`/api/products/${id}`);
    } catch {
        return null;
    }
}

/** Fetch products by category */
export async function getProductsByCategory(category: string): Promise<Product[]> {
    return getProducts({ category });
}

/** Search products by name/description */
export async function searchProducts(query: string): Promise<Product[]> {
    return getProducts({ search: query });
}
