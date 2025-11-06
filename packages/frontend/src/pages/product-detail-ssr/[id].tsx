import { GetServerSideProps } from "next";
import dynamic from "next/dynamic";
import { Product } from "@/types";
import { Breadcrumb } from "@/components/product-details/breadcrumb";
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

// Dynamically import client components that use hooks/context to avoid SSR issues
const ProductGallery = dynamic(
	() =>
		import("@/components/product-details/ssr/product-gallery").then((mod) => ({
			default: mod.ProductGallery,
		})),
	{ ssr: true }
);
const ProductInfo = dynamic(
	() =>
		import("@/components/product-details/ssr/product-info").then((mod) => ({
			default: mod.ProductInfo,
		})),
	{ ssr: true }
);
const ProductReviews = dynamic(
	() =>
		import("@/components/product-details/ssr/product-reviews").then((mod) => ({
			default: mod.ProductReviews,
		})),
	{ ssr: false }
);
const RelatedProducts = dynamic(
	() =>
		import("@/components/product-details/ssr/related-products").then((mod) => ({
			default: mod.RelatedProducts,
		})),
	{ ssr: false }
);

interface ProductDetailSSRProps {
	product: Product | null;
	productSlug: string;
}

export default function ProductDetailSSR({
	product,
	productSlug,
}: ProductDetailSSRProps) {
	if (!product) {
		return (
			<div className="bg-background min-h-screen">
				<div className="container mx-auto px-4 py-12 md:px-6">
					<div className="text-center text-red-600">Product not found</div>
				</div>
			</div>
		);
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
			url: `${SITE_CONFIG.url}/product-detail-ssr/${productSlug}`,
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
				canonical={`/product-detail-ssr/${productSlug}`}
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
							routeStrategy="ssr"
						/>
					</section>
				</div>
			</div>
		</>
	);
}

export const getServerSideProps: GetServerSideProps<
	ProductDetailSSRProps
> = async (context) => {
	const { id } = context.params || {};

	if (!id || typeof id !== "string") {
		return {
			notFound: true,
		};
	}

	try {
		// Fetch from the backend service
		const res = await fetch("http://localhost:8080/api/data/catalogue");
		const data = await res.json();

		// Find product by slug or numeric id
		const product = data.products.find(
			(p: Product) => p.slug === id || String(p.id) === String(id)
		);

		if (!product) {
			return {
				notFound: true,
			};
		}

		return {
			props: {
				product,
				productSlug: id,
			},
		};
	} catch (error) {
		console.error("Error fetching product:", error);
		return {
			notFound: true,
		};
	}
};
