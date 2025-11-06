import { Suspense } from "react";
import { Product } from "@/types";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Breadcrumb } from "@/components/product-details/breadcrumb";
import { ProductGallery } from "@/components/product-details/rsc/product-gallery";
import { ProductInfo } from "@/components/product-details/rsc/product-info";
import { ProductReviews } from "@/components/product-details/rsc/product-reviews";
import { RelatedProducts } from "@/components/product-details/rsc/related-products";
import { StoreInfo } from "@/components/product-details/store-info";
import { ProductDetailSkeleton } from "@/components/product-details/product-detail-skeleton";
import { categoryNameToSlug } from "@/lib/utils";
import { transformProduct } from "@/lib/utils/product-transform";
import {
	generateProductJsonLd,
	generateBreadcrumbJsonLd,
	truncateDescription,
	getCanonicalUrl,
	SITE_CONFIG,
} from "@/lib/seo";

interface ProductDetailRSCProps {
	params: Promise<{
		id: string;
	}>;
}

async function fetchProduct(id: string): Promise<Product | null> {
	try {
		const res = await fetch("http://localhost:8080/api/data/catalogue", {
			cache: "no-store",
		});
		const data = await res.json();

		// Find product by slug or numeric id
		const product = data.products.find(
			(p: Product) => p.slug === id || String(p.id) === String(id)
		);

		return product || null;
	} catch (error) {
		console.error("Error fetching product:", error);
		return null;
	}
}

// Generate dynamic metadata for the product page
export async function generateMetadata({
	params,
}: ProductDetailRSCProps): Promise<Metadata> {
	const { id } = await params;
	const product = await fetchProduct(id);

	if (!product) {
		return {
			title: "Product Not Found",
			description: "The requested product could not be found.",
		};
	}

	const transformedProduct = transformProduct(product);
	const productUrl = getCanonicalUrl(`/product-detail-rsc/${id}`);
	const description = truncateDescription(transformedProduct.description);
	const primaryImage = transformedProduct.images[0] || SITE_CONFIG.ogImage;

	return {
		title: `${transformedProduct.name} - Buy Online`,
		description: `${description} ${
			transformedProduct.stock > 0
				? "In stock and ready to ship."
				: "Currently out of stock."
		} Category: ${transformedProduct.category}.`,
		keywords: [
			transformedProduct.name,
			transformedProduct.category,
			"buy online",
			"shop now",
			transformedProduct.store.name,
			...transformedProduct.tags,
		],
		openGraph: {
			title: transformedProduct.name,
			description: description,
			url: productUrl,
			type: "website",
			images: [
				{
					url: primaryImage,
					width: 800,
					height: 600,
					alt: transformedProduct.name,
				},
			],
		},
		twitter: {
			card: "summary_large_image",
			title: transformedProduct.name,
			description: description,
			images: [primaryImage],
		},
		alternates: {
			canonical: productUrl,
		},
	};
}

async function ProductDetailContent({ id }: { id: string }) {
	const product = await fetchProduct(id);

	if (!product) {
		notFound();
	}

	const transformedProduct = transformProduct(product);
	const categorySlug = categoryNameToSlug(transformedProduct.category);
	const categoryHref = `/categories/${categorySlug}`;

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
			url: `${SITE_CONFIG.url}/product-detail-rsc/${id}`,
		},
	]);

	return (
		<>
			{/* Structured Data */}
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
			/>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
			/>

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
					currentProductSlug={id}
					routeStrategy="rsc"
				/>
			</section>
		</>
	);
}

export default async function ProductDetailRSC({
	params,
}: ProductDetailRSCProps) {
	const { id } = await params;

	return (
		<div className="bg-background min-h-screen">
			<div className="container mx-auto px-4 py-8 md:px-6">
				<Suspense fallback={<ProductDetailSkeleton />}>
					<ProductDetailContent id={id} />
				</Suspense>
			</div>
		</div>
	);
}
