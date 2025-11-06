/**
 * SEO utility functions and metadata generators
 */

import { Product } from "@/types";

export const SITE_CONFIG = {
	name: "Premium E-Commerce Store",
	description:
		"Discover high-quality products from trusted sellers. Shop electronics, fashion, home goods, and more with fast shipping and customer satisfaction guaranteed.",
	url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
	ogImage: "/og-image.jpg",
	twitterHandle: "@ecommerce",
};

/**
 * Generate structured data (JSON-LD) for a product
 */
export function generateProductJsonLd(product: {
	id: string;
	name: string;
	description: string;
	price: number;
	images: string[];
	rating: number;
	reviewCount: number;
	sku: string;
	stock: number;
	category: string;
}) {
	return {
		"@context": "https://schema.org",
		"@type": "Product",
		name: product.name,
		description: product.description,
		image: product.images,
		sku: product.sku,
		brand: {
			"@type": "Brand",
			name: SITE_CONFIG.name,
		},
		offers: {
			"@type": "Offer",
			url: `${SITE_CONFIG.url}/product/${product.id}`,
			priceCurrency: "AUD",
			price: product.price,
			availability:
				product.stock > 0
					? "https://schema.org/InStock"
					: "https://schema.org/OutOfStock",
			priceValidUntil: new Date(
				Date.now() + 30 * 24 * 60 * 60 * 1000
			).toISOString(),
		},
		aggregateRating:
			product.reviewCount > 0
				? {
						"@type": "AggregateRating",
						ratingValue: product.rating,
						reviewCount: product.reviewCount,
						bestRating: 5,
						worstRating: 1,
				  }
				: undefined,
		category: product.category,
	};
}

/**
 * Generate breadcrumb list structured data
 */
export function generateBreadcrumbJsonLd(
	items: Array<{ name: string; url: string }>
) {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			item: item.url,
		})),
	};
}

/**
 * Generate organization structured data
 */
export function generateOrganizationJsonLd() {
	return {
		"@context": "https://schema.org",
		"@type": "Organization",
		name: SITE_CONFIG.name,
		url: SITE_CONFIG.url,
		logo: `${SITE_CONFIG.url}/logo.png`,
		sameAs: [
			"https://facebook.com/ecommerce",
			"https://twitter.com/ecommerce",
			"https://instagram.com/ecommerce",
		],
	};
}

/**
 * Generate ItemList structured data for product listings
 */
export function generateItemListJsonLd(
	products: Array<{
		id: number;
		name: string;
		slug: string;
		price: number;
		images: Array<{ imageUrl: string }>;
	}>
) {
	return {
		"@context": "https://schema.org",
		"@type": "ItemList",
		itemListElement: products.slice(0, 20).map((product, index) => ({
			"@type": "ListItem",
			position: index + 1,
			url: `${SITE_CONFIG.url}/product/${product.slug}`,
			name: product.name,
			image: product.images[0]?.imageUrl || "",
		})),
	};
}

/**
 * Generate WebSite structured data with search functionality
 */
export function generateWebSiteJsonLd() {
	return {
		"@context": "https://schema.org",
		"@type": "WebSite",
		name: SITE_CONFIG.name,
		url: SITE_CONFIG.url,
		potentialAction: {
			"@type": "SearchAction",
			target: {
				"@type": "EntryPoint",
				urlTemplate: `${SITE_CONFIG.url}/search?q={search_term_string}`,
			},
			"query-input": "required name=search_term_string",
		},
	};
}

/**
 * Clean and truncate text for meta descriptions
 */
export function truncateDescription(
	text: string,
	maxLength: number = 155
): string {
	if (text.length <= maxLength) return text;
	return text.substring(0, maxLength - 3).trim() + "...";
}

/**
 * Generate canonical URL
 */
export function getCanonicalUrl(path: string): string {
	const cleanPath = path.startsWith("/") ? path : `/${path}`;
	return `${SITE_CONFIG.url}${cleanPath}`;
}
