# Database Initialization Scripts

Place your PostgreSQL initialization scripts in this directory. They will be executed in alphabetical order when the PostgreSQL container starts for the first time.

## Naming Convention

Use numbered prefixes to control execution order:

- `01-schema.sql` - Database schema (tables, types, etc.)
- `02-seed.sql` - Initial data
- `03-indexes.sql` - Indexes and constraints
- `04-views.sql` - Views and functions

## Example Schema

```sql
-- 01-schema.sql
CREATE TABLE IF NOT EXISTS stores (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    "compareAtPrice" DECIMAL(10,2),
    slug VARCHAR(255) UNIQUE NOT NULL,
    stock INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active',
    featured BOOLEAN DEFAULT false,
    "storeId" INTEGER REFERENCES stores(id),
    "categoryId" INTEGER REFERENCES categories(id),
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_images (
    id SERIAL PRIMARY KEY,
    "productId" INTEGER REFERENCES products(id) ON DELETE CASCADE,
    "imageUrl" TEXT NOT NULL,
    "altText" VARCHAR(255),
    "isPrimary" BOOLEAN DEFAULT false,
    "displayOrder" INTEGER DEFAULT 0,
    "createdAt" TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    "createdAt" TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_profiles (
    id SERIAL PRIMARY KEY,
    "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
    "firstName" VARCHAR(255),
    "lastName" VARCHAR(255),
    email VARCHAR(255),
    "createdAt" TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,
    "userId" INTEGER REFERENCES users(id),
    "productId" INTEGER REFERENCES products(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    "verifiedPurchase" BOOLEAN DEFAULT false,
    "createdAt" TIMESTAMP DEFAULT NOW()
);
```

## Example Seed Data

```sql
-- 02-seed.sql
INSERT INTO stores (name, slug) VALUES
    ('Tech Store', 'tech-store'),
    ('Fashion Outlet', 'fashion-outlet')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name) VALUES
    ('Electronics'),
    ('Clothing'),
    ('Accessories')
ON CONFLICT DO NOTHING;

-- Add your product data here
```

## Notes

- Scripts with `.sql` extension will be executed automatically
- Scripts with `.sh` extension can also be used for more complex initialization
- The PostgreSQL container will only run these scripts on first initialization
- To reinitialize, you need to remove the volume: `docker-compose down -v`
