import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
	MinusIcon,
	PlusIcon,
	Share2Icon,
	ChevronLeft,
	ChevronRight,
} from "lucide-react";

export function ProductDetailSkeleton() {
	return (
		<div className="bg-background min-h-screen">
			<div className="container mx-auto px-4 py-8 md:px-6">
				{/* Breadcrumb skeleton */}
				<div className="mb-6">
					<Skeleton className="h-5 w-64" />
				</div>

				{/* Main product section */}
				<div className="mt-6 grid gap-8 lg:grid-cols-2">
					{/* Gallery skeleton */}
					<div className="space-y-4">
						<Skeleton className="aspect-square w-full rounded-lg" />
						<div className="grid grid-cols-4 gap-2">
							{Array.from({ length: 4 }).map((_, i) => (
								<Skeleton key={i} className="aspect-square rounded-md" />
							))}
						</div>
					</div>

					{/* Product info skeleton */}
					<div className="space-y-8">
						<div className="space-y-4">
							<Skeleton className="h-9 w-3/4" />
							<div className="flex items-center gap-4">
								<div className="flex gap-1">
									{Array.from({ length: 5 }).map((_, i) => (
										<Skeleton key={i} className="h-4 w-4 rounded" />
									))}
								</div>
								<Skeleton className="h-5 w-20" />
							</div>
							<Skeleton className="h-8 w-32" />
						</div>

						<div className="space-y-4 border-t border-b py-4">
							<div className="flex items-center justify-between">
								<span className="font-medium text-muted-foreground">
									Quantity
								</span>
								<div className="flex items-center">
									<Button
										variant="outline"
										size="icon"
										className="h-8 w-8 rounded-r-none"
										disabled
									>
										<MinusIcon className="h-3 w-3" />
										<span className="sr-only">Decrease quantity</span>
									</Button>
									<div className="bg-background flex h-8 w-12 items-center justify-center border-y text-center text-sm text-muted-foreground">
										1
									</div>
									<Button
										variant="outline"
										size="icon"
										className="h-8 w-8 rounded-l-none"
										disabled
									>
										<PlusIcon className="h-3 w-3" />
										<span className="sr-only">Increase quantity</span>
									</Button>
								</div>
							</div>
							<div className="flex items-center justify-between">
								<span className="font-medium text-muted-foreground">
									Availability
								</span>
								<Skeleton className="h-5 w-32" />
							</div>
							<div className="flex items-center justify-between">
								<span className="font-medium text-muted-foreground">SKU</span>
								<Skeleton className="h-5 w-24" />
							</div>
						</div>

						<div className="flex flex-col items-center gap-4 sm:flex-row">
							<Button className="flex-1" size="lg" disabled>
								Add to Cart
							</Button>
							<Button variant="outline" size="icon" className="size-11" disabled>
								<Share2Icon className="size-5" />
								<span className="sr-only">Share product</span>
							</Button>
						</div>

						<div className="flex flex-wrap gap-2">
							{Array.from({ length: 3 }).map((_, i) => (
								<Skeleton key={i} className="h-6 w-20 rounded-full" />
							))}
						</div>

						{/* Store info skeleton */}
						<div className="rounded-lg border p-4">
							<div className="flex items-center gap-4">
								<Skeleton className="h-16 w-16 rounded-full" />
								<div className="flex-1 space-y-2">
									<Skeleton className="h-5 w-32" />
									<Skeleton className="h-4 w-48" />
								</div>
							</div>
							<div className="mt-4 flex justify-end">
								<Button variant="outline" size="sm" disabled>
									Visit Store
								</Button>
							</div>
						</div>
					</div>
				</div>

				{/* Description skeleton */}
				<section className="mt-12">
					<Skeleton className="mb-6 h-8 w-32" />
					<div className="space-y-2">
						<Skeleton className="h-4 w-full" />
						<Skeleton className="h-4 w-full" />
						<Skeleton className="h-4 w-5/6" />
						<Skeleton className="h-4 w-full" />
						<Skeleton className="h-4 w-4/5" />
					</div>
				</section>

				{/* Reviews skeleton */}
				<section className="mt-16">
					<Skeleton className="mb-8 h-8 w-24" />
					<div className="grid gap-8 md:grid-cols-[1fr_2fr]">
						<div className="space-y-4 rounded-lg border p-4">
							<Skeleton className="h-16 w-full" />
							<div className="space-y-2">
								{Array.from({ length: 5 }).map((_, i) => (
									<Skeleton key={i} className="h-6 w-full" />
								))}
							</div>
							<Button className="w-full" disabled>
								Write a Review
							</Button>
						</div>
						<div className="space-y-6">
							{Array.from({ length: 3 }).map((_, i) => (
								<div key={i} className="space-y-2 border-b pb-6">
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-2">
											<Skeleton className="h-10 w-10 rounded-full" />
											<div className="space-y-1">
												<Skeleton className="h-4 w-24" />
												<Skeleton className="h-3 w-32" />
											</div>
										</div>
										<div className="flex gap-1">
											{Array.from({ length: 5 }).map((_, j) => (
												<Skeleton key={j} className="h-4 w-4 rounded" />
											))}
										</div>
									</div>
									<Skeleton className="h-4 w-full" />
									<Skeleton className="h-4 w-3/4" />
								</div>
							))}
						</div>
					</div>
				</section>

				{/* Related products skeleton */}
				<section className="mt-16">
					<Skeleton className="mb-8 h-8 w-40" />
					<div className="relative">
						<div className="scrollbar-hide flex gap-4 overflow-x-auto pt-2 pb-4">
							{Array.from({ length: 6 }).map((_, index) => (
								<div key={index} className="min-w-[250px] md:min-w-[300px]">
									<div className="overflow-hidden rounded-md border py-0">
										<Skeleton className="aspect-square w-full" />
										<div className="flex flex-col items-start gap-2 p-4">
											<div className="flex w-full items-center justify-between text-sm">
												<Skeleton className="h-5 w-24" />
												<div className="flex items-center gap-2">
													<Skeleton className="h-3.5 w-3.5 rounded-full" />
													<Skeleton className="h-5 w-8" />
												</div>
											</div>
											<Skeleton className="h-5 w-3/5" />
											<Skeleton className="h-7 w-16" />
											<Button className="w-full" disabled>
												Add to Cart
											</Button>
										</div>
									</div>
								</div>
							))}
						</div>
						<div className="absolute -top-12 right-0 flex gap-2">
							<Button
								variant="outline"
								size="icon"
								className="h-8 w-8 rounded-full"
								disabled
								aria-label="Scroll left"
							>
								<ChevronLeft className="h-4 w-4" />
							</Button>
							<Button
								variant="outline"
								size="icon"
								className="h-8 w-8 rounded-full"
								disabled
								aria-label="Scroll right"
							>
								<ChevronRight className="h-4 w-4" />
							</Button>
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}

