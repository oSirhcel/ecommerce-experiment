-- Sample Seed Data for E-commerce Application
-- This file provides sample data for testing and development

-- Insert sample stores
INSERT INTO stores (id, name, slug, description) VALUES
    (1, 'TechHub Electronics', 'techhub-electronics', 'Your one-stop shop for the latest electronics and gadgets'),
    (2, 'Fashion Forward', 'fashion-forward', 'Trendy clothing and accessories for every occasion'),
    (3, 'Home & Living', 'home-living', 'Everything you need to make your house a home')
ON CONFLICT (slug) DO NOTHING;

-- Insert sample categories
INSERT INTO categories (id, name, slug, description) VALUES
    (1, 'Electronics', 'electronics', 'Phones, laptops, tablets and more'),
    (2, 'Clothing', 'clothing', 'Fashion for everyone'),
    (3, 'Accessories', 'accessories', 'Complete your look'),
    (4, 'Home & Garden', 'home-garden', 'Home improvement and garden supplies'),
    (5, 'Books', 'books', 'Reading material for all interests')
ON CONFLICT (slug) DO NOTHING;

-- Insert sample products
INSERT INTO products (id, name, sku, description, price, "compareAtPrice", slug, stock, status, featured, "storeId", "categoryId") VALUES
    (1, 'Premium Wireless Headphones', 'WHD-001', 'High-quality wireless headphones with active noise cancellation', 199.99, 249.99, 'premium-wireless-headphones', 50, 'active', true, 1, 1),
    (2, 'Smartphone Pro Max', 'SPH-002', 'Latest flagship smartphone with 5G connectivity', 999.99, 1099.99, 'smartphone-pro-max', 30, 'active', true, 1, 1),
    (3, 'Ultrabook Laptop', 'LPT-003', 'Thin and light laptop perfect for work and entertainment', 1299.99, 1499.99, 'ultrabook-laptop', 20, 'active', true, 1, 1),
    (4, 'Casual Cotton T-Shirt', 'TSH-004', 'Comfortable cotton t-shirt available in multiple colors', 29.99, 39.99, 'casual-cotton-tshirt', 200, 'active', false, 2, 2),
    (5, 'Designer Jeans', 'JNS-005', 'Premium denim jeans with a modern fit', 89.99, 119.99, 'designer-jeans', 150, 'active', false, 2, 2),
    (6, 'Leather Watch', 'WTH-006', 'Classic leather strap watch with minimalist design', 149.99, 199.99, 'leather-watch', 75, 'active', true, 2, 3),
    (7, 'Backpack Pro', 'BKP-007', 'Durable backpack with laptop compartment', 79.99, 99.99, 'backpack-pro', 100, 'active', false, 2, 3),
    (8, 'Smart Coffee Maker', 'CFM-008', 'WiFi-enabled coffee maker with scheduling features', 159.99, 189.99, 'smart-coffee-maker', 40, 'active', false, 3, 4),
    (9, 'LED Desk Lamp', 'LMP-009', 'Adjustable LED desk lamp with multiple brightness levels', 49.99, 69.99, 'led-desk-lamp', 120, 'active', false, 3, 4),
    (10, 'Bestselling Novel', 'BKS-010', 'Award-winning contemporary fiction novel', 24.99, 29.99, 'bestselling-novel', 250, 'active', false, 3, 5)
ON CONFLICT (slug) DO NOTHING;

-- Insert sample product images
INSERT INTO product_images ("productId", "imageUrl", "altText", "isPrimary", "displayOrder") VALUES
    -- Product 1: Headphones
    (1, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800', 'Premium Wireless Headphones - Front View', true, 1),
    (1, 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800', 'Premium Wireless Headphones - Side View', false, 2),
    
    -- Product 2: Smartphone
    (2, 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800', 'Smartphone Pro Max - Front', true, 1),
    (2, 'https://images.unsplash.com/photo-1592286927505-c0a9c68d6a08?w=800', 'Smartphone Pro Max - Back', false, 2),
    
    -- Product 3: Laptop
    (3, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800', 'Ultrabook Laptop - Open', true, 1),
    
    -- Product 4: T-Shirt
    (4, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', 'Casual Cotton T-Shirt', true, 1),
    
    -- Product 5: Jeans
    (5, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800', 'Designer Jeans', true, 1),
    
    -- Product 6: Watch
    (6, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800', 'Leather Watch', true, 1),
    
    -- Product 7: Backpack
    (7, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800', 'Backpack Pro', true, 1),
    
    -- Product 8: Coffee Maker
    (8, 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800', 'Smart Coffee Maker', true, 1),
    
    -- Product 9: Desk Lamp
    (9, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800', 'LED Desk Lamp', true, 1),
    
    -- Product 10: Book
    (10, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800', 'Bestselling Novel Cover', true, 1)
ON CONFLICT DO NOTHING;

-- Insert sample users
INSERT INTO users (id, username, email) VALUES
    (1, 'john_doe', 'john.doe@example.com'),
    (2, 'jane_smith', 'jane.smith@example.com'),
    (3, 'tech_enthusiast', 'tech@example.com'),
    (4, 'fashion_lover', 'fashion@example.com'),
    (5, 'book_reader', 'reader@example.com')
ON CONFLICT (username) DO NOTHING;

-- Insert sample user profiles
INSERT INTO user_profiles ("userId", "firstName", "lastName", email) VALUES
    (1, 'John', 'Doe', 'john.doe@example.com'),
    (2, 'Jane', 'Smith', 'jane.smith@example.com'),
    (3, 'Alex', 'Johnson', 'tech@example.com'),
    (4, 'Sarah', 'Williams', 'fashion@example.com'),
    (5, 'Michael', 'Brown', 'reader@example.com')
ON CONFLICT ("userId") DO NOTHING;

-- Insert sample reviews
INSERT INTO reviews ("userId", "productId", rating, comment, "verifiedPurchase") VALUES
    (1, 1, 5, 'Excellent sound quality! The noise cancellation is top-notch.', true),
    (2, 1, 4, 'Great headphones, but a bit pricey. Worth it for the quality though.', true),
    (3, 2, 5, 'Best phone I''ve ever owned. The camera is amazing!', true),
    (1, 2, 5, 'Lightning fast performance. Battery lasts all day.', true),
    (4, 2, 4, 'Great phone, but wish it came with a charger in the box.', false),
    (3, 3, 5, 'Perfect for work. Lightweight and powerful.', true),
    (2, 4, 5, 'Super comfortable and fits perfectly. Bought 3 more!', true),
    (4, 5, 4, 'Nice jeans, good quality denim. True to size.', true),
    (1, 6, 5, 'Beautiful watch. Gets compliments all the time.', true),
    (5, 6, 5, 'Elegant and minimalist. Perfect for any occasion.', false),
    (3, 7, 4, 'Good backpack with lots of pockets. Comfortable straps.', true),
    (2, 8, 5, 'Love waking up to fresh coffee! The app is user-friendly.', true),
    (1, 9, 4, 'Bright light with good adjustability. Would recommend.', true),
    (5, 10, 5, 'Couldn''t put it down! Highly recommend this book.', true),
    (4, 10, 5, 'Amazing story, well-written characters.', true)
ON CONFLICT DO NOTHING;

-- Reset sequences to continue from the last inserted ID
SELECT setval('stores_id_seq', (SELECT MAX(id) FROM stores));
SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories));
SELECT setval('products_id_seq', (SELECT MAX(id) FROM products));
SELECT setval('product_images_id_seq', (SELECT MAX(id) FROM product_images));
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
SELECT setval('user_profiles_id_seq', (SELECT MAX(id) FROM user_profiles));
SELECT setval('reviews_id_seq', (SELECT MAX(id) FROM reviews));

-- Log seed data completion
DO $$
BEGIN
    RAISE NOTICE 'Sample seed data inserted successfully';
    RAISE NOTICE 'Products: %', (SELECT COUNT(*) FROM products);
    RAISE NOTICE 'Reviews: %', (SELECT COUNT(*) FROM reviews);
    RAISE NOTICE 'Users: %', (SELECT COUNT(*) FROM users);
END $$;

