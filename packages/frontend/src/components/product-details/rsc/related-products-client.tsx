"use client";

import { useRef, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { Product } from "@/types";

interface RelatedProductsClientProps {
	relatedProducts: Product[];
	routeStrategy?: "csr" | "ssr" | "rsc";
}

export function RelatedProductsClient({
	relatedProducts,
	routeStrategy = "rsc",
}: RelatedProductsClientProps) {
	const scrollContainerRef = useRef<HTMLDivElement>(null);
	const [canScrollLeft, setCanScrollLeft] = useState(false);
	const [canScrollRight, setCanScrollRight] = useState(true);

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

