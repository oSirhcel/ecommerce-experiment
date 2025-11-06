"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import { Product } from "@/types";

interface RelatedProductsProps {
	category: string;
	currentProductSlug: string;
	routeStrategy?: "csr" | "ssr" | "rsc";
}

export function RelatedProducts({
	category,
	currentProductSlug,
	routeStrategy = "csr",
}: RelatedProductsProps) {
	const scrollContainerRef = useRef<HTMLDivElement>(null);
	const [canScrollLeft, setCanScrollLeft] = useState(false);
	const [canScrollRight, setCanScrollRight] = useState(true);
	const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(false);

	// Simple mobile detection
	const [isMobile, setIsMobile] = useState(false);

	useEffect(() => {
		const checkMobile = () => {
			setIsMobile(window.innerWidth < 768);
		};
		checkMobile();
		window.addEventListener("resize", checkMobile);
		return () => window.removeEventListener("resize", checkMobile);
	}, []);

	// Fetch related products
	useEffect(() => {
		const fetchRelatedProducts = async () => {
			try {
				setIsLoading(true);
				const res = await fetch("http://localhost:8080/api/data/catalogue");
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

				setRelatedProducts(filtered);
				setError(false);
			} catch (err) {
				console.error("Error fetching related products:", err);
				setError(true);
			} finally {
				setIsLoading(false);
			}
		};

		if (currentProductSlug) {
			fetchRelatedProducts();
		}
	}, [category, currentProductSlug]);

	const checkScrollButtons = () => {
		const container = scrollContainerRef.current;
		if (!container) return;

		setCanScrollLeft(container.scrollLeft > 0);
		setCanScrollRight(
			container.scrollLeft < container.scrollWidth - container.clientWidth - 10
		);
	};

	const scrollLeft = () => {
		const container = scrollContainerRef.current;
		if (!container) return;

		const scrollAmount = isMobile ? 300 : 600;
		container.scrollBy({ left: -scrollAmount, behavior: "smooth" });
	};

	const scrollRight = () => {
		const container = scrollContainerRef.current;
		if (!container) return;

		const scrollAmount = isMobile ? 300 : 600;
		container.scrollBy({ left: scrollAmount, behavior: "smooth" });
	};

	useEffect(() => {
		const container = scrollContainerRef.current;
		if (!container) return;

		const handleScroll = () => checkScrollButtons();
		container.addEventListener("scroll", handleScroll);

		// Initial check
		checkScrollButtons();

		// Check on window resize
		window.addEventListener("resize", checkScrollButtons);

		return () => {
			container.removeEventListener("scroll", handleScroll);
			window.removeEventListener("resize", checkScrollButtons);
		};
	}, [relatedProducts]);

	// Handle loading state
	if (isLoading) {
		return (
			<div className="relative">
				<div className="scrollbar-hide flex gap-4 overflow-x-auto pt-2 pb-4">
					{Array.from({ length: 6 }).map((_, index) => (
						<div key={index} className="min-w-[250px] md:min-w-[300px]">
							<ProductCardSkeleton />
						</div>
					))}
				</div>
			</div>
		);
	}

	// Handle error state
	if (error) {
		return (
			<div className="text-muted-foreground py-8 text-center">
				Unable to load related products.
			</div>
		);
	}

	// Handle empty state
	if (relatedProducts.length === 0) {
		return (
			<div className="text-muted-foreground py-8 text-center">
				No related products found.
			</div>
		);
	}

	return (
		<div className="relative">
			<div
				ref={scrollContainerRef}
				className="scrollbar-hide flex gap-4 overflow-x-auto pt-2 pb-4"
			>
				{relatedProducts.map((product) => (
					<div key={product.id} className="min-w-[250px] md:min-w-[300px]">
						<ProductCard
							slug={product.slug}
							name={product.name}
							price={product.price}
							image={product.images[0]?.imageUrl || "/placeholder.svg"}
							rating={product.reviews.averageRating}
							store={product.store.name}
							category={product.category.name}
							compareAtPrice={product.compareAtPrice}
							routeStrategy={routeStrategy}
						/>
					</div>
				))}
			</div>
			<div className="absolute -top-12 right-0 flex gap-2">
				<Button
					variant="outline"
					size="icon"
					onClick={scrollLeft}
					disabled={!canScrollLeft}
					className="h-8 w-8 rounded-full"
					aria-label="Scroll left"
				>
					<ChevronLeft className="h-4 w-4" />
				</Button>
				<Button
					variant="outline"
					size="icon"
					onClick={scrollRight}
					disabled={!canScrollRight}
					className="h-8 w-8 rounded-full"
					aria-label="Scroll right"
				>
					<ChevronRight className="h-4 w-4" />
				</Button>
			</div>
		</div>
	);
}

