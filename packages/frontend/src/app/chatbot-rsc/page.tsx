import { Metadata } from "next";
import { getCanonicalUrl } from "@/lib/seo";
import ChatbotRSCClient from "./page-client";

export const metadata: Metadata = {
	title: "AI Customer Support Chatbot",
	description:
		"Get instant help with our AI-powered customer support chatbot. Ask questions about products, orders, shipping, and more. Available 24/7 to assist you.",
	keywords: [
		"customer support",
		"chatbot",
		"AI assistant",
		"help",
		"support",
		"customer service",
	],
	openGraph: {
		title: "AI Customer Support Chatbot",
		description:
			"Get instant help with our AI-powered customer support chatbot.",
		url: getCanonicalUrl("/chatbot-rsc"),
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: "AI Customer Support Chatbot",
		description:
			"Get instant help with our AI-powered customer support chatbot.",
	},
	alternates: {
		canonical: getCanonicalUrl("/chatbot-rsc"),
	},
	robots: {
		index: true,
		follow: true,
	},
};

export default function ChatbotRSC() {
	return <ChatbotRSCClient />;
}
