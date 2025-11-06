import { Pool } from "pg";

const PORT = 8080;

// Helper function to simulate realistic DB/API latency
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

// Configure PostgreSQL connection pool with best practices
const pool = new Pool({
	connectionString: "postgresql://postgres:postgres@localhost:5432/ecommerce",
	max: 20, // maximum number of clients in the pool
	idleTimeoutMillis: 30000, // close idle clients after 30 seconds
	connectionTimeoutMillis: 2000, // return error after 2 seconds if connection not established
	query_timeout: 10000, // 10 second query timeout
});

// Handle pool errors - critical for production
pool.on("error", (err, client) => {
	console.error("Unexpected error on idle client", err);
	// In production, you might want to log this to an error tracking service
});

pool.on("connect", (client) => {
	console.log("New client connected to database");
});

// Graceful shutdown
process.on("SIGTERM", async () => {
	console.log("SIGTERM received, closing database pool...");
	await pool.end();
	process.exit(0);
});

Bun.serve({
	async fetch(request) {
		const url = new URL(request.url);
		console.log("Backend: Received request for URL:", url.pathname);

		// Enable CORS for all requests
		const headers = {
			"Content-Type": "application/json",
			"Access-Control-Allow-Origin": "*",
			"Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
			"Access-Control-Allow-Headers": "Content-Type",
		};

		// Handle preflight requests
		if (request.method === "OPTIONS") {
			return new Response(null, { headers });
		}

		if (url.pathname === "/api/data/catalogue") {
			console.log("Backend: Received request for catalogue data.");

			const client = await pool.connect();
			console.log("Backend: Connected to database.");
			try {
				// Simulate a slow database query
				await delay(1500);

				// Fetch all products
				const productsQuery = `
					SELECT p.id, p.name, p.sku, p.description, p.price, p."compareAtPrice", p.slug, p.stock, p.status, p.featured, p."storeId", p."categoryId", p."createdAt", p."updatedAt",
						s.id as storeId, s.name as storeName, s.slug as storeSlug,
						c.id as category_id, c.name as category_name
					FROM products p
					LEFT JOIN stores s ON p."storeId" = s.id
					LEFT JOIN categories c ON p."categoryId" = c.id
					ORDER BY p."createdAt" DESC
          LIMIT 100
				`;
				const productsResult = await client.query(productsQuery);
				const productsData = productsResult.rows.map((p) => ({
					id: p.id,
					name: p.name,
					sku: p.sku,
					description: p.description,
					price: parseFloat(p.price),
					compareAtPrice: p.compareAtPrice
						? parseFloat(p.compareAtPrice)
						: null,
					slug: p.slug,
					stock: p.stock,
					status: p.status,
					featured: p.featured,
					storeId: p.storeId,
					categoryId: p.categoryId,
					createdAt: p.createdAt,
					updatedAt: p.updatedAt,
					store: { id: p.storeId, name: p.storeName, slug: p.storeSlug },
					category: { id: p.category_id, name: p.category_name },
				}));

				if (productsData.length === 0) {
					return Response.json({ products: [] }, { headers });
				}

				const productIds = productsData.map((p) => p.id);

				// Batch Fetch Images and Reviews in Parallel
				const [imagesResult, reviewsResult] = await Promise.all([
					client.query(
						`SELECT "productId", id, "imageUrl", "altText", "isPrimary", "displayOrder" 
						FROM product_images 
						WHERE "productId" = ANY($1::int[]) 
						ORDER BY "displayOrder" ASC`,
						[productIds]
					),
					client.query(
						`SELECT "productId", ROUND(AVG(rating)::numeric, 2) as "averageRating", COUNT(*) as "reviewCount" 
						FROM reviews 
						WHERE "productId" = ANY($1::int[]) 
						GROUP BY "productId"`,
						[productIds]
					),
				]);

				// Map images by product_id
				const imagesByProductId = new Map();
				imagesResult.rows.forEach((img) => {
					if (!imagesByProductId.has(img.productId)) {
						imagesByProductId.set(img.productId, []);
					}
					imagesByProductId.get(img.productId).push({
						id: img.id,
						imageUrl: img.imageUrl,
						altText: img.altText,
						isPrimary: img.isPrimary,
						displayOrder: img.displayOrder,
					});
				});

				// Map reviews by product_id
				const reviewsByProductId = new Map();
				reviewsResult.rows.forEach((review) => {
					reviewsByProductId.set(review.productId, {
						averageRating: parseFloat(review.averageRating),
						reviewCount: parseInt(review.reviewCount),
					});
				});

				// Combine results
				const productsWithImages = productsData.map((product) => ({
					...product,
					images: imagesByProductId.get(product.id) || [],
					reviews: reviewsByProductId.get(product.id) || {
						averageRating: 0,
						reviewCount: 0,
					},
				}));

				return new Response(JSON.stringify({ products: productsWithImages }), {
					headers,
				});
			} catch (err) {
				console.error("Database query error:", err);
				return new Response(
					JSON.stringify({ error: "Failed to fetch catalogue data" }),
					{ status: 500, headers }
				);
			} finally {
				client.release();
			}
		}

		if (url.pathname === "/") {
			return new Response(JSON.stringify({ status: "OK" }), { headers });
		}

		// Health check endpoint that tests database connection
		if (url.pathname === "/api/health") {
			try {
				const result = await pool.query("SELECT NOW() as time");
				return new Response(
					JSON.stringify({
						status: "OK",
						database: "connected",
						timestamp: result.rows[0].time,
					}),
					{ headers }
				);
			} catch (err) {
				console.error("Health check failed:", err);
				return new Response(
					JSON.stringify({
						status: "ERROR",
						database: "disconnected",
						error: err instanceof Error ? err.message : "Unknown error",
					}),
					{ status: 503, headers }
				);
			}
		}

		// GET /api/reviews - Fetch reviews for a product
		if (url.pathname === "/api/reviews" && request.method === "GET") {
			console.log("Backend: Received request for reviews.");

			const client = await pool.connect();
			try {
				const { searchParams } = url;
				const productId = searchParams.get("productId");
				const sort = searchParams.get("sort") ?? "newest";

				if (!productId) {
					return new Response(
						JSON.stringify({ error: "Product ID is required" }),
						{ status: 400, headers }
					);
				}

				const productIdNum = parseInt(productId, 10);
				if (isNaN(productIdNum)) {
					return new Response(JSON.stringify({ error: "Invalid product ID" }), {
						status: 400,
						headers,
					});
				}

				// Build sorting - using safe column names to prevent SQL injection
				let orderByColumn: string;
				let orderByDirection: "ASC" | "DESC";
				switch (sort) {
					case "oldest":
						orderByColumn = `r."createdAt"`;
						orderByDirection = "ASC";
						break;
					case "highest":
						orderByColumn = `r.rating`;
						orderByDirection = "DESC";
						break;
					case "lowest":
						orderByColumn = `r.rating`;
						orderByDirection = "ASC";
						break;
					case "newest":
					default:
						orderByColumn = `r."createdAt"`;
						orderByDirection = "DESC";
						break;
				}

				// Fetch reviews with user info
				const reviewsQuery = `
					SELECT 
						r.id,
						r."userId",
						r."productId",
						r.rating,
						r.comment,
						r."verifiedPurchase",
						r."createdAt",
						u.username,
						up."firstName",
						up."lastName",
						up.email as "userEmail"
					FROM reviews r
					LEFT JOIN users u ON r."userId" = u.id
					LEFT JOIN "user_profiles" up ON r."userId" = up."userId"
					WHERE r."productId" = $1
					ORDER BY ${orderByColumn} ${orderByDirection}
				`;

				const reviewsResult = await client.query(reviewsQuery, [productIdNum]);

				// Calculate stats
				const statsQuery = `
					SELECT 
						ROUND(AVG(rating)::numeric, 2) as average,
						COUNT(*)::int as total
					FROM reviews
					WHERE "productId" = $1
				`;
				const statsResult = await client.query(statsQuery, [productIdNum]);

				// Calculate rating distribution
				const distributionQuery = `
					SELECT 
						rating,
						COUNT(*)::int as count
					FROM reviews
					WHERE "productId" = $1
					GROUP BY rating
				`;
				const distributionResult = await client.query(distributionQuery, [
					productIdNum,
				]);

				// Build distribution object
				const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
					1: 0,
					2: 0,
					3: 0,
					4: 0,
					5: 0,
				};
				distributionResult.rows.forEach(({ rating, count }) => {
					if (rating >= 1 && rating <= 5) {
						distribution[rating as keyof typeof distribution] = count;
					}
				});

				const stats = {
					average: parseFloat(statsResult.rows[0]?.average ?? "0"),
					total: parseInt(statsResult.rows[0]?.total ?? "0", 10),
					distribution,
				};

				// Format reviews data
				const formattedReviews = reviewsResult.rows.map((review) => {
					// Create display name: prefer full name from profile, fallback to username
					let displayName = "Anonymous";
					if (review.firstName && review.lastName) {
						displayName = `${review.firstName} ${review.lastName}`;
					} else if (review.firstName) {
						displayName = review.firstName;
					} else if (review.username) {
						displayName = review.username;
					}

					return {
						id: review.id,
						userId: review.userId,
						productId: review.productId,
						rating: review.rating,
						comment: review.comment,
						verifiedPurchase: review.verifiedPurchase,
						createdAt: review.createdAt,
						user: {
							name: displayName,
							email: review.userEmail ?? "",
						},
					};
				});

				return new Response(
					JSON.stringify({
						reviews: formattedReviews,
						stats: {
							average: stats.average,
							total: stats.total,
							distribution: stats.distribution,
						},
					}),
					{ headers }
				);
			} catch (err) {
				console.error("Error fetching reviews:", err);
				return new Response(
					JSON.stringify({ error: "Failed to fetch reviews" }),
					{ status: 500, headers }
				);
			} finally {
				client.release();
			}
		}

		// Streaming chat endpoint for chatbot RSC
		if (url.pathname === "/api/chat/stream") {
			console.log("Backend: Received request for streaming chat.");

			const stream = new ReadableStream({
				async start(controller) {
					const message =
						"This is a streaming response from the server. Each character is sent individually to simulate token generation.";
					const encoder = new TextEncoder();

					for (let i = 0; i < message.length; i++) {
						controller.enqueue(encoder.encode(message[i]));
						await delay(50); // Simulate token generation delay
					}

					controller.close();
				},
			});

			return new Response(stream, {
				headers: {
					"Content-Type": "text/plain; charset=utf-8",
					"Access-Control-Allow-Origin": "*",
					"Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
					"Access-Control-Allow-Headers": "Content-Type",
				},
			});
		}

		return new Response("Not found", { status: 404 });
	},
	port: PORT,
});

console.log(`Backend server listening on port ${PORT}`);
