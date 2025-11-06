import { ProductCardSkeleton } from "@/components/ProductCard";
import ProductList from "@/components/ProductList";
import { Suspense } from "react";
import { Metadata } from "next";
import {
	SITE_CONFIG,
	generateItemListJsonLd,
	getCanonicalUrl,
} from "@/lib/seo";

export const metadata: Metadata = {
	title: "Product Catalogue - Shop All Products",
	description:
		"Browse our extensive collection of high-quality products. Find electronics, fashion, home goods, and more from trusted sellers with fast shipping and great prices.",
	keywords: [
		"product catalogue",
		"shop online",
		"buy products",
		"online store",
		"ecommerce",
		"shopping",
	],
	openGraph: {
		title: "Product Catalogue - Shop All Products",
		description:
			"Browse our extensive collection of high-quality products from trusted sellers.",
		url: getCanonicalUrl("/catalogue-rsc"),
		type: "website",
		images: [
			{
				url: SITE_CONFIG.ogImage,
				width: 1200,
				height: 630,
				alt: "Product Catalogue",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: "Product Catalogue - Shop All Products",
		description:
			"Browse our extensive collection of high-quality products from trusted sellers.",
	},
	alternates: {
		canonical: getCanonicalUrl("/catalogue-rsc"),
	},
};

async function FetchProducts() {
	// This is a React Server Component, it runs on the server
	const res = await fetch("http://localhost:8080/api/data/catalogue", {
		cache: "no-store",
	});
	const data = await res.json();

	return <ProductList products={data.products} routeStrategy="rsc" />;
}

async function GenerateStructuredData() {
	const res = await fetch("http://localhost:8080/api/data/catalogue", {
		cache: "no-store",
	});
	const data = await res.json();
	const itemListSchema = generateItemListJsonLd(data.products);

	return (
		<script
			type="application/ld+json"
			dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
		/>
	);
}

export default function CatalogueRSC() {
	return (
		<div className="p-8">
			<Suspense fallback={null}>
				<GenerateStructuredData />
			</Suspense>
			<h1 className="text-3xl font-bold mb-6">
				Product Catalogue (Streaming RSC with Suspense)
			</h1>
			<p className="text-gray-600 mb-4">
				This page uses React Server Components with Suspense for streaming SSR.
			</p>
			<main className="max-w-9/12 mx-auto">
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
					<Suspense fallback={<ProductListSkeleton />}>
						<FetchProducts />
					</Suspense>
				</div>
			</main>
		</div>
	);
}

const ProductListSkeleton = () => {
	return (
		<>
			{Array.from({ length: 100 }).map((_, index) => (
				<ProductCardSkeleton key={index} />
			))}
		</>
	);
};
