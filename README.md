# E-commerce Experiment

A monorepo project for experimenting with different rendering strategies in e-commerce applications. This project compares Client-Side Rendering (CSR), Server-Side Rendering (SSR), and React Server Components (RSC) performance metrics.

## Project Overview

This repository contains three main packages:

- **Frontend**: Next.js 16 application with multiple rendering strategy implementations
- **Backend**: Bun-based REST API server with PostgreSQL integration
- **Testing**: Performance testing suite using Lighthouse and Puppeteer for load testing

The application includes product catalog, product detail pages, and chatbot functionality with different rendering implementations to compare their performance characteristics.

## Prerequisites

- **Bun** (v1.0+) - JavaScript runtime and package manager
- **Docker** - For running PostgreSQL database
- **Docker Compose** - For orchestrating containers
- **Node.js** (optional) - For k6 load testing tool
- **k6** (optional) - For advanced load testing

## Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies and workspace packages
bun install
```

### 2. Set Up Database

Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ecommerce
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=ecommerce
```

Start the PostgreSQL database using Docker:

```bash
docker run -d \
  --name ecommerce-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ecommerce \
  -p 5432:5432 \
  -v ecommerce-db-data:/var/lib/postgresql/data \
  -v ./init-db:/docker-entrypoint-initdb.d \
  postgres:16-alpine
```

This command:
- Runs PostgreSQL 16 Alpine (lightweight)
- Maps port 5432 to localhost
- Creates a named volume for persistent data
- Mounts init scripts from `./init-db` directory for automatic schema and seed data initialization

### 3. Verify Database Connection

The database initialization scripts will automatically run on first startup:
- `01-schema.sql` - Creates tables and schema
- `02-seed.sql` - Populates initial data

To verify the database is working:

```bash
psql postgresql://postgres:postgres@localhost:5432/ecommerce
```

### 4. Start the Backend

In a new terminal:

```bash
bun run backend
```

The backend API server will start on `http://localhost:8080`

### 5. Start the Frontend

In another terminal:

```bash
bun run frontend
```

The frontend development server will start on `http://localhost:3000`

### 6. Access the Application

Open your browser and navigate to:
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:8080`

## Project Structure

```
ecommerce-experiment/
├── packages/
│   ├── frontend/              # Next.js application
│   │   ├── src/
│   │   │   ├── app/          # App router pages
│   │   │   ├── pages/        # Pages router pages (legacy)
│   │   │   ├── components/   # React components
│   │   │   ├── lib/          # Utilities and helpers
│   │   │   └── types/        # TypeScript types
│   │   └── package.json
│   ├── backend/               # Bun API server
│   │   ├── index.ts          # Main server file
│   │   └── package.json
│   └── testing/               # Performance testing
│       ├── run-test.ts       # Lighthouse performance tests
│       ├── load-test.js      # k6 load testing script
│       └── package.json
├── init-db/                   # Database initialization
│   ├── 01-schema.sql         # Database schema
│   ├── 02-seed.sql           # Sample data
│   └── README.md
├── Caddyfile                 # Reverse proxy configuration
├── package.json              # Root workspace configuration
└── bun.lock                  # Bun lockfile
```

## Available Scripts

### Root Level Scripts

```bash
# Start backend server
bun run backend

# Start frontend development server
bun run frontend

# Run baseline performance tests (no load)
bun run test:baseline

# Run performance tests under high load
bun run test:highload

# Run all tests (baseline + high load)
bun run test:all

# Compare test results
bun run test:compare
```

### Package-Specific Scripts

**Frontend:**
```bash
cd packages/frontend
bun run dev      # Development server
bun run build    # Production build
bun run start    # Start production server
bun run lint     # Run ESLint
```

**Backend:**
```bash
cd packages/backend
bun run start    # Start API server
```

**Testing:**
```bash
cd packages/testing
bun run run-test.ts --url=http://localhost:3000  # Run Lighthouse tests
```

## Database Management

### Docker Commands

```bash
# List running containers
docker ps

# View container logs
docker logs ecommerce-db

# Stop the database
docker stop ecommerce-db

# Start the database (if already created)
docker start ecommerce-db

# Remove the database (delete all data)
docker rm ecommerce-db

# Remove the volume (delete persistent data)
docker volume rm ecommerce-db-data

# Connect to database with psql
psql postgresql://postgres:postgres@localhost:5432/ecommerce

# Create a backup
docker exec ecommerce-db pg_dump -U postgres ecommerce > backup.sql

# Restore from backup
psql postgresql://postgres:postgres@localhost:5432/ecommerce < backup.sql
```

### Database Schema

The database includes the following tables:

- **stores** - Store information
- **categories** - Product categories
- **products** - Product data with pricing and inventory
- **product_images** - Product images and metadata
- **users** - User accounts
- **user_profiles** - User profile information
- **reviews** - Product reviews and ratings

See `init-db/README.md` for detailed schema information.

## Rendering Strategies

The frontend implements three different rendering approaches to the same pages:

### Client-Side Rendering (CSR)
- Pages render entirely in the browser
- Located in `/pages/catalogue-csr.tsx`, `/pages/product-detail-csr/[id].tsx`, etc.
- Route: `/catalogue-csr`, `/product-detail-csr/[id]`

### Server-Side Rendering (SSR)
- Pages render on the server for each request
- Located in `/pages/catalogue-ssr.tsx`, `/pages/product-detail-ssr/[id].tsx`, etc.
- Route: `/catalogue-ssr`, `/product-detail-ssr/[id]`

### React Server Components (RSC)
- Uses Next.js App Router with server components
- Located in `/app/catalogue-rsc/page.tsx`, `/app/product-detail-rsc/[id]/page.tsx`, etc.
- Route: `/catalogue-rsc`, `/product-detail-rsc/[id]`

## Performance Testing

The testing suite uses:

- **Lighthouse** - Core Web Vitals and SEO auditing
- **Puppeteer** - Browser automation
- **k6** - Load testing and stress testing

### Running Tests

```bash
# Baseline (no load)
bun run test:baseline

# High load (simulates k6 load test while running Lighthouse)
bun run test:highload

# Full test suite
bun run test:all
```

Results are saved to:
- `packages/testing/test-results-baseline.json` - Baseline metrics
- `packages/testing/test-results-high-load.json` - Under-load metrics

### Test Metrics

The test suite measures:
- **LCP** (Largest Contentful Paint)
- **CLS** (Cumulative Layout Shift)
- **INP** (Interaction to Next Paint)
- **TBT** (Total Blocking Time)
- **Performance Score** (0-100)
- **SEO Score** (0-100)

## Technology Stack

### Frontend
- **Next.js** 16 - React framework
- **React** 19 - UI library
- **Tailwind CSS** 4 - Styling
- **Radix UI** - Accessible component library
- **TypeScript** 5 - Type safety

### Backend
- **Bun** - JavaScript runtime
- **Node.js PostgreSQL** (pg) - Database driver
- **CORS** - Cross-origin resource sharing

### Database
- **PostgreSQL** 16 Alpine - Relational database

### Testing & DevOps
- **Lighthouse** - Performance auditing
- **Puppeteer** - Browser automation
- **k6** - Load testing
- **Docker** - Containerization

## Development Workflow

1. **Start Services**
   ```bash
   # Terminal 1: Database
   docker run -d --name ecommerce-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ecommerce -p 5432:5432 -v ecommerce-db-data:/var/lib/postgresql/data -v ./init-db:/docker-entrypoint-initdb.d postgres:16-alpine
   
   # Terminal 2: Backend
   bun run backend
   
   # Terminal 3: Frontend
   bun run frontend
   ```

2. **Access the Application**
   - Frontend: `http://localhost:3000`
   - Backend: `http://localhost:8080`

3. **Make Changes**
   - Backend changes: Auto-reload not enabled; restart with `bun run backend`
   - Frontend changes: Hot module replacement enabled
   - Database changes: Edit files in `init-db/` and restart container with `docker restart ecommerce-db`

4. **Run Tests**
   ```bash
   bun run test:all
   ```

## Troubleshooting

### Database Connection Issues

```bash
# Check if container is running
docker ps | grep ecommerce-db

# View logs
docker logs ecommerce-db

# Restart container
docker restart ecommerce-db
```

### Port Conflicts

If ports are already in use:
- Frontend (3000): Modify `next.config.ts`
- Backend (8080): Modify `packages/backend/index.ts`
- Database (5432): Change Docker port mapping `-p 5433:5432`

### Missing Database Tables

Reinitialize the database:

```bash
# Stop and remove the database
docker stop ecommerce-db
docker rm ecommerce-db
docker volume rm ecommerce-db-data

# Start fresh (scripts will re-run)
docker run -d \
  --name ecommerce-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ecommerce \
  -p 5432:5432 \
  -v ecommerce-db-data:/var/lib/postgresql/data \
  -v ./init-db:/docker-entrypoint-initdb.d \
  postgres:16-alpine
```

## Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ecommerce
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=ecommerce

# Frontend Configuration (if needed)
NEXT_PUBLIC_API_URL=http://localhost:8080

# Testing Configuration (if needed)
TEST_BASE_URL=http://localhost:3000
```

## Contributing

When making changes:

1. Install dependencies: `bun install`
2. Test your changes locally
3. Run the test suite: `bun run test:all`
4. Verify all rendering strategies work correctly
5. Check console logs for errors

## License

MIT

## Notes

- This is an experimental project for comparing rendering strategies
- The database uses Docker for easy setup and teardown
- The backend is built with Bun for improved performance
- All services communicate over HTTP/localhost
- Consider using environment-specific configuration for production deployments
