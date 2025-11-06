import { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const baseUrl = SITE_CONFIG.url;

	// Static pages
	const staticPages: MetadataRoute.Sitemap = [
		{
			url: baseUrl,
			lastModified: new Date(),
			changeFrequency: "daily",
			priority: 1,
		},
		{
			url: `${baseUrl}/catalogue-rsc`,
			lastModified: new Date(),
			changeFrequency: "daily",
			priority: 0.9,
		},
		{
			url: `${baseUrl}/catalogue-ssr`,
			lastModified: new Date(),
			changeFrequency: "daily",
			priority: 0.9,
		},
		{
			url: `${baseUrl}/catalogue-csr`,
			lastModified: new Date(),
			changeFrequency: "daily",
			priority: 0.9,
		},
		{
			url: `${baseUrl}/chatbot-rsc`,
			lastModified: new Date(),
			changeFrequency: "weekly",
			priority: 0.5,
		},
		{
			url: `${baseUrl}/chatbot-ssr`,
			lastModified: new Date(),
			changeFrequency: "weekly",
			priority: 0.5,
		},
		{
			url: `${baseUrl}/chatbot-csr`,
			lastModified: new Date(),
			changeFrequency: "weekly",
			priority: 0.5,
		},
	];

	// Fetch products for dynamic product pages
	let productPages: MetadataRoute.Sitemap = [];
	try {
		const res = await fetch("http://localhost:8080/api/data/catalogue", {
			cache: "no-store",
		});
		const data = await res.json();

		// Generate sitemap entries for RSC product pages (primary product pages)
		productPages = data.products.map((product: any) => ({
			url: `${baseUrl}/product-detail-rsc/${product.slug}`,
			lastModified: new Date(product.updatedAt),
			changeFrequency: "weekly" as const,
			priority: 0.8,
		}));

		// Add SSR and CSR variants for completeness (optional, or use alternates)
		const ssrProductPages = data.products.map((product: any) => ({
			url: `${baseUrl}/product-detail-ssr/${product.slug}`,
			lastModified: new Date(product.updatedAt),
			changeFrequency: "weekly" as const,
			priority: 0.7,
		}));

		const csrProductPages = data.products.map((product: any) => ({
			url: `${baseUrl}/product-detail-csr/${product.slug}`,
			lastModified: new Date(product.updatedAt),
			changeFrequency: "weekly" as const,
			priority: 0.7,
		}));

		productPages = [...productPages, ...ssrProductPages, ...csrProductPages];
	} catch (error) {
		console.error("Error fetching products for sitemap:", error);
	}

	return [...staticPages, ...productPages];
}

