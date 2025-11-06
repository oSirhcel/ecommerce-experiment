import { useState, useEffect } from "react";
import ProductList from "@/components/ProductList";
import { SEOHead } from "@/components/seo/SEOHead";
import { generateItemListJsonLd, generateWebSiteJsonLd } from "@/lib/seo";
import { Product } from "@/types";

export default function CatalogueCsr() {
	const [products, setProducts] = useState<Product[]>([]);

	useEffect(() => {
		// Fetch directly from backend server
		fetch("http://localhost:8080/api/data/catalogue")
			.then((res) => res.json())
			.then((data) => setProducts(data.products))
			.catch((err) => console.error("Error fetching products:", err));
	}, []);

	// Generate structured data when products are loaded
	const structuredData =
		products.length > 0
			? [generateWebSiteJsonLd(), generateItemListJsonLd(products)]
			: [generateWebSiteJsonLd()];

	return (
		<>
			<SEOHead
				title="Product Catalogue - Shop All Products"
				description="Browse our extensive collection of high-quality products. Find electronics, fashion, home goods, and more from trusted sellers with fast shipping and great prices."
				canonical="/catalogue-csr"
				keywords={[
					"product catalogue",
					"shop online",
					"buy products",
					"online store",
					"ecommerce",
					"shopping",
				]}
				structuredData={structuredData}
			/>
			<div className="p-8">
				<h1 className="text-3xl font-bold mb-6">
					Product Catalogue (Client-Side Rendering)
				</h1>
				<p className="text-gray-600 mb-4">
					This page uses client-side rendering with the Pages Router.
				</p>
				<main className="max-w-9/12 mx-auto">
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
						<ProductList products={products} routeStrategy="csr" />
					</div>
				</main>
			</div>
		</>
	);
}
