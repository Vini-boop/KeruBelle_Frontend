/**
 * Central Neon DB client + schema bootstrap
 * All tables are created here on first run — idempotent.
 */
import { neon } from '@neondatabase/serverless';

export function getDb() {
    const url = process.env.EXPO_PUBLIC_DATABASE_URL;
    if (!url) throw new Error('EXPO_PUBLIC_DATABASE_URL is not set');
    return neon(url);
}

/** Run once on app start to ensure all tables exist */
export async function bootstrapDatabase(): Promise<void> {
    const sql = getDb();

    // ── Users ──────────────────────────────────────────────────
    await sql`
        CREATE TABLE IF NOT EXISTS users (
            id               SERIAL PRIMARY KEY,
            google_id        TEXT UNIQUE,
            full_name        TEXT NOT NULL,
            email            TEXT UNIQUE NOT NULL,
            profile_picture  TEXT,
            password_hash    TEXT,
            created_at       TIMESTAMPTZ DEFAULT NOW(),
            updated_at       TIMESTAMPTZ DEFAULT NOW()
        )
    `;

    // ── Products ───────────────────────────────────────────────
    await sql`
        CREATE TABLE IF NOT EXISTS products (
            id          SERIAL PRIMARY KEY,
            name        TEXT    NOT NULL,
            description TEXT,
            price       NUMERIC(10,2) NOT NULL,
            image_url   TEXT,
            category    TEXT,
            tag         TEXT,
            rating      NUMERIC(3,1) DEFAULT 4.5,
            reviews     INTEGER DEFAULT 0,
            in_stock    BOOLEAN DEFAULT TRUE,
            created_at  TIMESTAMPTZ DEFAULT NOW()
        )
    `;

    // ── Cart items (persisted per user) ────────────────────────
    await sql`
        CREATE TABLE IF NOT EXISTS cart_items (
            id          SERIAL PRIMARY KEY,
            user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
            quantity    INTEGER NOT NULL DEFAULT 1,
            added_at    TIMESTAMPTZ DEFAULT NOW(),
            UNIQUE(user_id, product_id)
        )
    `;

    // ── Wishlist ───────────────────────────────────────────────
    await sql`
        CREATE TABLE IF NOT EXISTS wishlist (
            id          SERIAL PRIMARY KEY,
            user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
            added_at    TIMESTAMPTZ DEFAULT NOW(),
            UNIQUE(user_id, product_id)
        )
    `;

    // ── Orders ─────────────────────────────────────────────────
    await sql`
        CREATE TABLE IF NOT EXISTS orders (
            id           SERIAL PRIMARY KEY,
            user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            status       TEXT NOT NULL DEFAULT 'pending',
            subtotal     NUMERIC(10,2) NOT NULL,
            shipping     NUMERIC(10,2) NOT NULL DEFAULT 500,
            total        NUMERIC(10,2) NOT NULL,
            created_at   TIMESTAMPTZ DEFAULT NOW(),
            updated_at   TIMESTAMPTZ DEFAULT NOW()
        )
    `;

    // ── Order items ────────────────────────────────────────────
    await sql`
        CREATE TABLE IF NOT EXISTS order_items (
            id          SERIAL PRIMARY KEY,
            order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
            product_id  INTEGER NOT NULL REFERENCES products(id),
            name        TEXT NOT NULL,
            price       NUMERIC(10,2) NOT NULL,
            quantity    INTEGER NOT NULL,
            image_url   TEXT
        )
    `;

    // ── Seed products if table is empty ────────────────────────
    const count = await sql`SELECT COUNT(*) as n FROM products`;
    if (Number(count[0].n) === 0) {
        await seedProducts(sql);
    }
}

async function seedProducts(sql: ReturnType<typeof neon>) {
    const products = [
        { name: 'Brown Leather Tote', description: 'Elegant brown leather tote bag perfect for work and shopping.', price: 900, image_url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80', category: 'Tote', tag: 'Bestseller', rating: 4.5, reviews: 7403 },
        { name: 'Blue Crossbody Bag', description: 'Stylish blue crossbody bag with adjustable strap for casual outings.', price: 700, image_url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80', category: 'Crossbody', tag: 'Top Rated', rating: 4.8, reviews: 16586 },
        { name: 'Classic Red Satchel', description: 'Classic red satchel with structured design for professional settings.', price: 999, image_url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80', category: 'Satchel', tag: null, rating: 4.5, reviews: 19551 },
        { name: 'Pink Shoulder Bag', description: 'Chic pink shoulder bag for any occasion.', price: 850, image_url: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80', category: 'Shoulder', tag: 'New', rating: 4.7, reviews: 23932 },
        { name: 'Black Mini Handbag', description: 'Compact black mini handbag with gold hardware.', price: 650, image_url: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600&q=80', category: 'Clutch', tag: null, rating: 4.6, reviews: 10795 },
        { name: 'Beige Luxury Tote', description: 'Premium beige luxury tote with suede interior.', price: 1200, image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80', category: 'Tote', tag: 'Luxury', rating: 4.9, reviews: 5090 },
        { name: 'Tan Leather Satchel', description: 'Tan leather satchel with multiple compartments.', price: 920, image_url: 'https://images.unsplash.com/photo-1575032617751-6ddec2089882?w=600&q=80', category: 'Satchel', tag: null, rating: 4.6, reviews: 12340 },
        { name: 'Blush Mini Bag', description: 'Elegant blush bag with gold chain strap.', price: 780, image_url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80', category: 'Clutch', tag: 'New', rating: 4.4, reviews: 8821 },
        { name: 'Half Moon Bag', description: 'Handbag with two rounded corners. Iconic from Louis Vuitton.', price: 1500, image_url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80', category: 'Luxury', tag: 'Luxury', rating: 4.9, reviews: 3210 },
        { name: 'Classic Clutch', description: 'Small handbag designed to be handheld. Perfect for evening occasions.', price: 550, image_url: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80', category: 'Clutch', tag: null, rating: 4.3, reviews: 6540 },
        { name: 'Bucket Bag', description: 'Rounded base with drawstring cinched opening.', price: 720, image_url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80', category: 'Shoulder', tag: null, rating: 4.5, reviews: 9870 },
        { name: 'Envelope Clutch', description: 'Slim clutch with a triangle flap closure.', price: 480, image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80', category: 'Clutch', tag: 'New', rating: 4.4, reviews: 4320 },
    ];

    for (const p of products) {
        await sql`
            INSERT INTO products (name, description, price, image_url, category, tag, rating, reviews)
            VALUES (${p.name}, ${p.description}, ${p.price}, ${p.image_url}, ${p.category}, ${p.tag}, ${p.rating}, ${p.reviews})
        `;
    }
}
