export interface Product {
	id: number;
	name: string;
	sku: string;
	description: string;
	price: number;
	compareAtPrice: number | null;
	slug: string;
	stock: number;
	status: string;
	featured: boolean;
	storeId: string;
	categoryId: number;
	createdAt: string;
	updatedAt: string;
	store: {
		id: string;
		name: string;
		slug: string;
	};
	category: {
		id: number;
		name: string;
	};
	images: {
		id: number;
		imageUrl: string;
		altText: string;
		isPrimary: boolean;
		displayOrder: number;
	}[];
	reviews: {
		averageRating: number;
		reviewCount: number;
	};
}
