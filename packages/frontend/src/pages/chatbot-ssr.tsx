import { GetServerSideProps } from "next";
import { useState } from "react";
import { SEOHead } from "@/components/seo/SEOHead";

interface ChatMessage {
	role: string;
	content: string;
}

interface ChatbotSSRProps {
	initialMessages: ChatMessage[];
}

export default function ChatbotSSR({ initialMessages }: ChatbotSSRProps) {
	const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
	const [input, setInput] = useState("");

	const handleSendMessage = () => {
		if (input.trim()) {
			setMessages([...messages, { role: "user", content: input }]);

			// Simulate a response
			setTimeout(() => {
				setMessages((prev) => [
					...prev,
					{
						role: "assistant",
						content: `You said: "${input}". This response was generated on the client after SSR.`,
					},
				]);
			}, 300);

			setInput("");
		}
	};

	return (
		<>
			<SEOHead
				title="AI Customer Support Chatbot"
				description="Get instant help with our AI-powered customer support chatbot. Ask questions about products, orders, shipping, and more. Available 24/7 to assist you."
				canonical="/chatbot-ssr"
				keywords={[
					"customer support",
					"chatbot",
					"AI assistant",
					"help",
					"support",
					"customer service",
				]}
			/>
			<div className="p-8 max-w-2xl mx-auto">
				<h1 className="text-3xl font-bold mb-6">Chatbot (SSR)</h1>
				<p className="text-gray-600 mb-4">
					This page uses server-side rendering with the Pages Router. Initial
					data is rendered on the server.
				</p>

				<div
					className="border rounded-lg p-4 h-96 overflow-y-auto bg-gray-50 mb-4"
					id="chat-message-response"
				>
					{messages.map((msg, idx) => (
						<div
							key={idx}
							className={`mb-3 ${
								msg.role === "user" ? "text-right" : "text-left"
							}`}
						>
							<span
								className={`inline-block px-4 py-2 rounded-lg ${
									msg.role === "user"
										? "bg-blue-500 text-white"
										: "bg-gray-300 text-gray-800"
								}`}
							>
								{msg.content}
							</span>
						</div>
					))}
				</div>

				<div className="flex gap-2">
					<input
						type="text"
						value={input}
						onChange={(e) => setInput(e.target.value)}
						onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
						placeholder="Type your message..."
						className="flex-1 border rounded px-3 py-2"
					/>
					<button
						id="send-button"
						onClick={handleSendMessage}
						className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
					>
						Send
					</button>
				</div>
			</div>
		</>
	);
}

export const getServerSideProps: GetServerSideProps<
	ChatbotSSRProps
> = async () => {
	// Initial messages can be fetched from the server
	const initialMessages: ChatMessage[] = [
		{
			role: "assistant",
			content: "Hello! This chatbot was server-side rendered. How can I help?",
		},
	];

	return {
		props: {
			initialMessages,
			revalidate: 10,
		},
	};
};
