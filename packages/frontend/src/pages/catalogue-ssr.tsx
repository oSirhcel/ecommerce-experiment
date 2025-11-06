import ProductList from "@/components/ProductList";
import { GetServerSideProps } from "next";
import { Product } from "@/types";
import { SEOHead } from "@/components/seo/SEOHead";
import { generateItemListJsonLd, generateWebSiteJsonLd } from "@/lib/seo";

export const getServerSideProps: GetServerSideProps = async () => {
	// Fetch from the backend service name within Docker network
	const res = await fetch("http://localhost:8080/api/data/catalogue");
	const data = await res.json();
	return { props: { products: data.products as Product[] } };
};

export default function CatalogueSSR({ products }: { products: Product[] }) {
	const structuredData = [
		generateWebSiteJsonLd(),
		generateItemListJsonLd(products),
	];

	return (
		<>
			<SEOHead
				title="Product Catalogue - Shop All Products"
				description="Browse our extensive collection of high-quality products. Find electronics, fashion, home goods, and more from trusted sellers with fast shipping and great prices."
				canonical="/catalogue-ssr"
				keywords={[
					"product catalogue",
					"shop online",
					"buy products",
					"online store",
					"ecommerce",
					"shopping",
				]}
				structuredData={structuredData}
			/>
			<div className="p-8">
				<h1 className="text-3xl font-bold mb-6">
					Product Catalogue (Server-Side Rendering)
				</h1>
				<p className="text-gray-600 mb-4">
					This page uses server-side rendering with the Pages Router. Data is
					fetched on the server for each request.
				</p>
				<main className="max-w-9/12 mx-auto">
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
						<ProductList products={products} routeStrategy="ssr" />
					</div>
				</main>
			</div>
		</>
	);
}
