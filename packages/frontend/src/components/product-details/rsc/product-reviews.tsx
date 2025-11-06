import { ProductReviewsClient } from "./product-reviews-client";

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

async function fetchReviews(productId: number): Promise<ReviewsData | null> {
	try {
		const response = await fetch(
			`http://localhost:8080/api/reviews?productId=${productId}&sort=newest`,
			{ cache: "no-store" }
		);

		if (!response.ok) {
			return null;
		}

		return await response.json();
	} catch (err) {
		console.error("Error fetching reviews:", err);
		return null;
	}
}

export async function ProductReviews({ productId }: ProductReviewsProps) {
	const reviewsData = await fetchReviews(productId);

	if (!reviewsData) {
		return (
			<div className="space-y-8">
				<div className="text-center text-red-600">
					<p>Failed to load reviews. Please try again later.</p>
				</div>
			</div>
		);
	}

	return (
		<ProductReviewsClient
			reviews={reviewsData.reviews}
			stats={reviewsData.stats}
		/>
	);
}

