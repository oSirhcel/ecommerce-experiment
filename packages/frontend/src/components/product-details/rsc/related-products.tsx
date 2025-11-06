import { RelatedProductsClient } from "./related-products-client";
import { Product } from "@/types";

interface RelatedProductsProps {
	category: string;
	currentProductSlug: string;
	routeStrategy?: "csr" | "ssr" | "rsc";
}

async function fetchRelatedProducts(
	category: string,
	currentProductSlug: string
): Promise<Product[]> {
	try {
		const res = await fetch("http://localhost:8080/api/data/catalogue", {
			cache: "no-store",
		});
		const data = await res.json();

		// Filter products by category, exclude current product, limit to 6
		const filtered = data.products
			.filter(
				(p: Product) =>
					p.category?.name === category &&
					p.slug !== currentProductSlug &&
					String(p.id) !== String(currentProductSlug)
			)
			.slice(0, 6);

		return filtered;
	} catch (err) {
		console.error("Error fetching related products:", err);
		return [];
	}
}

export async function RelatedProducts({
	category,
	currentProductSlug,
	routeStrategy = "rsc",
}: RelatedProductsProps) {
	const relatedProducts = await fetchRelatedProducts(
		category,
		currentProductSlug
	);

	return (
		<RelatedProductsClient
			relatedProducts={relatedProducts}
			routeStrategy={routeStrategy}
		/>
	);
}

