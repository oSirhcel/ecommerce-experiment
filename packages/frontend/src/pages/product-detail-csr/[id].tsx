"use client";

import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Product } from "@/types";
import { Breadcrumb } from "@/components/product-details/breadcrumb";
import { ProductDetailSkeleton } from "@/components/product-details/product-detail-skeleton";
import { ProductGallery } from "@/components/product-details/csr/product-gallery";
import { ProductInfo } from "@/components/product-details/csr/product-info";
import { ProductReviews } from "@/components/product-details/csr/product-reviews";
import { RelatedProducts } from "@/components/product-details/csr/related-products";
import { StoreInfo } from "@/components/product-details/store-info";
import { categoryNameToSlug } from "@/lib/utils";
import { transformProduct } from "@/lib/utils/product-transform";
import { SEOHead } from "@/components/seo/SEOHead";
import {
	generateProductJsonLd,
	generateBreadcrumbJsonLd,
	truncateDescription,
	SITE_CONFIG,
} from "@/lib/seo";

export default function ProductDetailCSR() {
	const router = useRouter();
	const { id } = router.query;
	const [product, setProduct] = useState<Product | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (id) {
			// Fetch product data from the backend
			fetch("http://localhost:8080/api/data/catalogue")
				.then((res) => res.json())
				.then((data: { products: Product[] }) => {
					// Find product by slug or numeric id
					const foundProduct = data.products.find(
						(p: Product) => p.slug === id || String(p.id) === String(id)
					);
					setProduct(foundProduct || null);
					setLoading(false);
				})
				.catch((err) => {
					console.error("Error fetching product:", err);
					setLoading(false);
				});
		}
	}, [id]);

	if (loading) {
		return <ProductDetailSkeleton />;
	}

	if (!product) {
		return (
			<div className="bg-background min-h-screen">
				<div className="container mx-auto px-4 py-12 md:px-6">
					<div className="text-center text-red-600">
						Failed to load product.
					</div>
				</div>
			</div>
		);
	}

	const transformedProduct = transformProduct(product);
	const categorySlug = categoryNameToSlug(transformedProduct.category);
	const categoryHref = `/categories/${categorySlug}`;
	const productSlug = typeof id === "string" ? id : product.slug;

	// Generate structured data
	const productSchema = generateProductJsonLd({
		id: transformedProduct.id,
		name: transformedProduct.name,
		description: transformedProduct.description,
		price: transformedProduct.price,
		images: transformedProduct.images,
		rating: transformedProduct.rating,
		reviewCount: transformedProduct.reviewCount,
		sku: transformedProduct.sku,
		stock: transformedProduct.stock,
		category: transformedProduct.category,
	});

	const breadcrumbSchema = generateBreadcrumbJsonLd([
		{ name: "Home", url: SITE_CONFIG.url },
		{
			name: transformedProduct.category,
			url: `${SITE_CONFIG.url}${categoryHref}`,
		},
		{
			name: transformedProduct.name,
			url: `${SITE_CONFIG.url}/product-detail-csr/${id}`,
		},
	]);

	const description = truncateDescription(transformedProduct.description);
	const primaryImage = transformedProduct.images[0] || SITE_CONFIG.ogImage;

	return (
		<>
			<SEOHead
				title={`${transformedProduct.name} - Buy Online`}
				description={`${description} ${
					transformedProduct.stock > 0
						? "In stock and ready to ship."
						: "Currently out of stock."
				} Category: ${transformedProduct.category}.`}
				canonical={`/product-detail-csr/${id}`}
				ogImage={primaryImage}
				ogType="product"
				keywords={[
					transformedProduct.name,
					transformedProduct.category,
					"buy online",
					"shop now",
					transformedProduct.store.name,
					...transformedProduct.tags,
				]}
				structuredData={[productSchema, breadcrumbSchema]}
			/>
			<div className="bg-background min-h-screen">
				<div className="container mx-auto px-4 py-8 md:px-6">
					<Breadcrumb
						items={[
							{ label: "Home", href: "/" },
							{
								label: transformedProduct.category,
								href: categoryHref,
							},
							{
								label: transformedProduct.name,
								href: `#`,
								current: true,
							},
						]}
					/>

					<div className="mt-6 grid gap-8 lg:grid-cols-2">
						<ProductGallery images={transformedProduct.images} />
						<div className="space-y-8">
							<ProductInfo product={transformedProduct} />
							<StoreInfo store={transformedProduct.store} />
						</div>
					</div>

					<section className="mt-12">
						<h2 className="mb-6 text-2xl font-bold">Description</h2>
						<p className="text-muted-foreground whitespace-pre-line">
							{transformedProduct.description}
						</p>
					</section>

					<section className="mt-16">
						<h2 className="mb-8 text-2xl font-bold">Reviews</h2>
						<ProductReviews productId={product.id} />
					</section>

					<section className="mt-16">
						<h2 className="mb-8 text-2xl font-bold">Related Products</h2>
						<RelatedProducts
							category={transformedProduct.category}
							currentProductSlug={productSlug}
							routeStrategy="csr"
						/>
					</section>
				</div>
			</div>
		</>
	);
}
