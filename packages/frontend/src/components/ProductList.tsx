import { Product } from "@/types";
import { ProductCard, ProductCardSkeleton } from "./ProductCard";

export default function ProductList({
	products,
	routeStrategy,
}: {
	products: Product[];
	routeStrategy?: "csr" | "ssr" | "rsc";
}) {
	if (!products || products.length === 0) {
		return (
			<>
				{Array.from({ length: 100 }).map((_, index) => (
					<ProductCardSkeleton key={index} />
				))}
			</>
		);
	}

	return (
		<>
			{products.map((product: Product) => (
				<ProductCard
					key={product.id}
					slug={product.slug}
					name={product.name}
					price={product.price}
					image={product.images?.[0]?.imageUrl || "/placeholder.svg"}
					rating={product.reviews?.averageRating || 0}
					store={product.store?.name || "Unknown Store"}
					category={product.category?.name || "Uncategorized"}
					compareAtPrice={product.compareAtPrice}
					routeStrategy={routeStrategy}
				/>
			))}
		</>
	);
}
