/**
 * SEO Head component for Pages Router
 * Use this component in CSR/SSR pages to add proper meta tags
 */

import Head from "next/head";
import { SITE_CONFIG } from "@/lib/seo";

interface SEOHeadProps {
	title: string;
	description: string;
	canonical?: string;
	ogImage?: string;
	ogType?: "website" | "article" | "product";
	keywords?: string[];
	noindex?: boolean;
	structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
}

export function SEOHead({
	title,
	description,
	canonical,
	ogImage = SITE_CONFIG.ogImage,
	ogType = "website",
	keywords = [],
	noindex = false,
	structuredData,
}: SEOHeadProps) {
	const fullTitle = `${title} | ${SITE_CONFIG.name}`;
	const canonicalUrl = canonical
		? `${SITE_CONFIG.url}${canonical}`
		: SITE_CONFIG.url;
	const imageUrl = ogImage.startsWith("http")
		? ogImage
		: `${SITE_CONFIG.url}${ogImage}`;

	return (
		<Head>
			{/* Primary Meta Tags */}
			<title>{fullTitle}</title>
			<meta name="title" content={fullTitle} />
			<meta name="description" content={description} />
			{keywords.length > 0 && (
				<meta name="keywords" content={keywords.join(", ")} />
			)}

			{/* Canonical URL */}
			<link rel="canonical" href={canonicalUrl} />

			{/* Open Graph / Facebook */}
			<meta property="og:type" content={ogType} />
			<meta property="og:url" content={canonicalUrl} />
			<meta property="og:title" content={fullTitle} />
			<meta property="og:description" content={description} />
			<meta property="og:image" content={imageUrl} />
			<meta property="og:image:width" content="1200" />
			<meta property="og:image:height" content="630" />
			<meta property="og:site_name" content={SITE_CONFIG.name} />
			<meta property="og:locale" content="en_AU" />

			{/* Twitter */}
			<meta name="twitter:card" content="summary_large_image" />
			<meta name="twitter:url" content={canonicalUrl} />
			<meta name="twitter:title" content={fullTitle} />
			<meta name="twitter:description" content={description} />
			<meta name="twitter:image" content={imageUrl} />
			<meta name="twitter:site" content={SITE_CONFIG.twitterHandle} />
			<meta name="twitter:creator" content={SITE_CONFIG.twitterHandle} />

			{/* Robots */}
			{noindex ? (
				<meta name="robots" content="noindex, nofollow" />
			) : (
				<meta
					name="robots"
					content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
				/>
			)}

			{/* Structured Data */}
			{structuredData && (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(
							Array.isArray(structuredData) ? structuredData : [structuredData]
						),
					}}
				/>
			)}
		</Head>
	);
}
