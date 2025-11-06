import { Product } from "@/types";

export function transformProduct(product: Product) {
	return {
		id: product.id.toString(),
		name: product.name,
		price: product.price ? product.price / 100 : 0,
		discountPrice: product.compareAtPrice
			? product.compareAtPrice / 100
			: undefined,
		rating: product.reviews?.averageRating ?? 0,
		reviewCount: product.reviews?.reviewCount ?? 0,
		stock: product.stock,
		sku: product.sku ?? `${product.id.toString().padStart(6, "0")}`,
		description: product.description ?? "No description available",
		features: [
			"High quality product",
			"Fast shipping",
			"Customer satisfaction guaranteed",
		],
		specifications: [
			{ name: "Product ID", value: product.id.toString() },
			{ name: "SKU", value: product.sku ?? "N/A" },
			{ name: "Category", value: product.category?.name ?? "Uncategorized" },
			{ name: "Store", value: product.store?.name ?? "Unknown Store" },
			{ name: "Stock", value: product.stock.toString() },
			{
				name: "Added",
				value: new Date(product.createdAt).toLocaleDateString(),
			},
		],
		images: product.images.map((img) => img.imageUrl),
		category: product.category?.name ?? "Uncategorized",
		tags: [
			"product",
			product.category?.name?.toLowerCase() ?? "general",
		].filter(Boolean),
		store: {
			id: product.store?.id ?? "unknown",
			name: product.store?.name ?? "Unknown Store",
			slug: product.store?.slug ?? "unknown-store",
			logo: "/placeholder.svg",
			rating: 0,
			productCount: 0,
			joinedDate: new Date().toISOString(),
		},
	};
}
