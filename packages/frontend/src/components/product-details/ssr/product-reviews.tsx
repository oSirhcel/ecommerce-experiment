"use client";

import { useState, useEffect } from "react";
import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface Review {
	id: number;
	rating: number;
	comment: string | null;
	createdAt: string;
	userId: string;
	verifiedPurchase: boolean;
	user: {
		name: string;
		email: string;
	};
}

interface ReviewsData {
	reviews: Review[];
	stats: {
		average: number;
		total: number;
		distribution: {
			1: number;
			2: number;
			3: number;
			4: number;
			5: number;
		};
	};
}

interface ProductReviewsProps {
	productId: number;
}

export function ProductReviews({ productId }: ProductReviewsProps) {
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [reviews, setReviews] = useState<Review[]>([]);
	const [stats, setStats] = useState<ReviewsData["stats"]>({
		average: 0,
		total: 0,
		distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
	});
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(false);

	useEffect(() => {
		const fetchReviews = async () => {
			try {
				setIsLoading(true);
				setError(false);

				const response = await fetch(
					`http://localhost:8080/api/reviews?productId=${productId}&sort=newest`
				);

				if (!response.ok) {
					throw new Error("Failed to fetch reviews");
				}

				const data: ReviewsData = await response.json();
				setReviews(data.reviews);
				setStats(data.stats);
			} catch (err) {
				console.error("Error fetching reviews:", err);
				setError(true);
			} finally {
				setIsLoading(false);
			}
		};

		if (productId) {
			fetchReviews();
		}
	}, [productId]);

	const renderStars = (rating: number) => {
		return Array.from({ length: 5 }).map((_, i) => (
			<Star
				key={i}
				className={`h-5 w-5 ${
					i < rating ? "fill-primary text-primary" : "text-muted-foreground"
				}`}
			/>
		));
	};

	if (isLoading) {
		return (
			<div className="space-y-8">
				<div className="grid gap-8 md:grid-cols-[1fr_2fr]">
					<div className="space-y-4 rounded-lg border p-4">
						<Skeleton className="h-16 w-full" />
						<Skeleton className="h-32 w-full" />
						<Skeleton className="h-10 w-full" />
					</div>
					<div className="space-y-6">
						<Skeleton className="h-6 w-48" />
						<div className="space-y-4">
							{[...Array(3).keys()].map((i) => (
								<Skeleton key={i} className="h-24 w-full" />
							))}
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="space-y-8">
				<div className="text-center text-red-600">
					<p>Failed to load reviews. Please try again later.</p>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-8">
			<div className="grid gap-8 md:grid-cols-[1fr_2fr]">
				<div className="space-y-4 rounded-lg border p-4">
					<div className="text-center">
						<div className="text-4xl font-bold">{stats.average.toFixed(1)}</div>
						<div className="flex justify-center">
							{renderStars(Math.round(stats.average))}
						</div>
						<div className="text-muted-foreground mt-1 text-sm">
							Based on {stats.total} reviews
						</div>
					</div>

					<div className="space-y-2">
						{[5, 4, 3, 2, 1].map((rating) => (
							<div key={rating} className="flex items-center gap-2">
								<div className="flex w-20 items-center">
									<span className="mr-1">{rating}</span>
									<Star className="fill-primary text-primary h-4 w-4" />
								</div>
								<div className="bg-muted h-2 flex-1 overflow-hidden rounded-full">
									<div
										className="bg-primary h-full"
										style={{
											width: `${
												stats.total > 0
													? (stats.distribution[
															rating as keyof typeof stats.distribution
													  ] /
															stats.total) *
													  100
													: 0
											}%`,
										}}
									></div>
								</div>
								<div className="text-muted-foreground w-10 text-right text-sm">
									{
										stats.distribution[
											rating as keyof typeof stats.distribution
										]
									}
								</div>
							</div>
						))}
					</div>

					<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
						<DialogTrigger asChild>
							<Button id="write-review-button" className="w-full">
								Write a Review
							</Button>
						</DialogTrigger>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Write a Review</DialogTitle>
							</DialogHeader>
							<div className="space-y-4">
								<div>
									<label className="text-sm font-medium">Rating</label>
									<div className="mt-1 flex gap-1">{renderStars(5)}</div>
								</div>
								<div>
									<label className="text-sm font-medium">
										Comment (optional)
									</label>
									<div className="text-muted-foreground mt-2 text-sm">
										Review submission is currently disabled.
									</div>
								</div>
							</div>
						</DialogContent>
					</Dialog>
				</div>

				<div className="space-y-6">
					<div className="flex items-center justify-between">
						<h3 className="text-lg font-medium">Customer Reviews</h3>
					</div>

					<div className="space-y-6">
						{reviews.length === 0 ? (
							<div className="text-muted-foreground py-8 text-center">
								No reviews yet. Be the first to review this product!
							</div>
						) : (
							reviews.map((review: Review) => (
								<div
									key={review.id}
									className="space-y-2 border-b pb-6 last:border-0"
								>
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-2">
											<Avatar>
												<AvatarImage
													src="/placeholder.svg"
													alt={review.user.name}
												/>
												<AvatarFallback>
													{review.user.name.charAt(0)}
												</AvatarFallback>
											</Avatar>
											<div>
												<div className="font-medium">{review.user.name}</div>
												<div className="text-muted-foreground text-xs">
													{new Date(review.createdAt).toLocaleDateString()}
													{review.verifiedPurchase && (
														<span className="ml-2 text-green-600">
															✓ Verified Purchase
														</span>
													)}
												</div>
											</div>
										</div>
										<div className="flex items-center gap-2">
											<div className="flex">{renderStars(review.rating)}</div>
										</div>
									</div>

									{review.comment && (
										<div>
											<p className="text-muted-foreground">{review.comment}</p>
										</div>
									)}
								</div>
							))
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
