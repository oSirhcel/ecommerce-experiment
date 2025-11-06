"use client";
import { StarIcon } from "lucide-react";
import Link from "next/link";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "./ui/button";
import { useState } from "react";

interface ProductCardProps {
	slug: string;
	name: string;
	price: number;
	image: string;
	rating: number;
	store: string;
	category: string;
	compareAtPrice?: number | null;
	routeStrategy?: "csr" | "ssr" | "rsc";
}

// A fake API function that simulates a network request with a delay.
// This is asynchronous and DOES NOT block the main thread.
const fakeAddToCartAPI = () => {
	return new Promise((resolve) => {
		setTimeout(() => {
			resolve({ success: true, item: "My Cool Product" });
		}, 500); // Simulate a 500ms network latency
	});
};

// Build product detail URL based on route strategy
const getProductDetailUrl = (
	slug: string,
	routeStrategy?: "csr" | "ssr" | "rsc"
): string => {
	const strategy = routeStrategy || "csr";
	return `/product-detail-${strategy}/${slug}`;
};

export function ProductCard({
	slug,
	name,
	price,
	image,
	rating,
	store,
	category,
	compareAtPrice,
	routeStrategy,
}: ProductCardProps) {
	const [buttonState, setButtonState] = useState<
		"idle" | "loading" | "success" | "error"
	>("idle");

	const productUrl = getProductDetailUrl(slug, routeStrategy);

	const handleAddToCart = async () => {
		// === THIS IS THE WORK THAT AFFECTS INP ===
		// Immediately update the UI to provide feedback.
		// This state change will cause React to re-render, and this is what INP measures.
		setButtonState("loading");

		const response = await fakeAddToCartAPI();

		if ((response as { success: boolean }).success) {
			setButtonState("success");
		}
	};

	// Calculate discount if compareAtPrice exists and is greater than price
	const hasDiscount =
		compareAtPrice != null && compareAtPrice > 0 && compareAtPrice > price;
	const discountPercentage = hasDiscount
		? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
		: 0;

	return (
		<Link href={productUrl} className="group block">
			<Card className="hover:border-primary/50 overflow-hidden border py-0 transition-all duration-300 hover:shadow-lg">
				<CardContent className="p-0">
					<div className="relative overflow-hidden">
						<img
							src={image || "/placeholder.svg"}
							alt={name}
							className="aspect-square w-full object-contain transition-transform duration-300 group-hover:scale-105"
						/>
						{hasDiscount && discountPercentage > 0 && (
							<Badge className="absolute top-2 left-2 bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900 dark:text-green-100 dark:hover:bg-green-900">
								{discountPercentage}% OFF
							</Badge>
						)}
						<Badge className="absolute top-3 right-3 shadow-sm">
							{category}
						</Badge>
					</div>
				</CardContent>
				<CardFooter className="flex flex-col items-start gap-2 p-4">
					<div className="flex w-full items-center justify-between text-sm">
						<p className="text-muted-foreground">{store}</p>
						<div className="flex items-center gap-1">
							<StarIcon className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
							<span className="font-medium">{rating}</span>
						</div>
					</div>
					<h3 className="group-hover:text-primary line-clamp-1 leading-snug font-medium transition-colors">
						{name}
					</h3>
					<p className="text-lg font-bold">${price.toFixed(2)}</p>
					<div className="w-full">
						<Button
							id="add-to-cart-button"
							className="w-full"
							onClick={(e) => {
								e.preventDefault();
								handleAddToCart();
							}}
							disabled={buttonState === "loading"}
						>
							{buttonState === "loading" ? "Adding..." : "Add to Cart"}
						</Button>
						{buttonState === "success" && (
							<div className="add-to-cart-success-indicator mt-2 text-sm text-green-600 dark:text-green-400">
								✓ Added to cart!
							</div>
						)}
					</div>
				</CardFooter>
			</Card>
		</Link>
	);
}

export function ProductCardSkeleton() {
	return (
		<Card className="overflow-hidden border py-0">
			<CardContent className="p-0">
				<div className="relative overflow-hidden">
					<Skeleton className="aspect-square w-full" />
				</div>
			</CardContent>
			<CardFooter className="flex flex-col items-start gap-2 p-4">
				<div className="flex w-full items-center justify-between text-sm">
					<Skeleton className="h-5 w-24" />
					<div className="flex items-center gap-2">
						<Skeleton className="h-3.5 w-3.5 rounded-full" />
						<Skeleton className="h-5 w-8" />
					</div>
				</div>
				<Skeleton className="h-5 w-3/5" />
				<Skeleton className="h-7.5 w-16" />
			</CardFooter>
		</Card>
	);
}
