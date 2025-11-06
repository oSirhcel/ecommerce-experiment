"use client";

import { useState } from "react";

export default function ChatbotRSCClient() {
	const [messages, setMessages] = useState<
		Array<{ role: string; content: string }>
	>([{ role: "assistant", content: "Hello! How can I help you?" }]);
	const [input, setInput] = useState("");

	const handleSendMessage = async () => {
		if (input.trim()) {
			const userMessage = input;
			setMessages([...messages, { role: "user", content: userMessage }]);
			setInput("");

			// Add placeholder assistant message that will be updated as stream arrives
			setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

			try {
				const response = await fetch("http://localhost:8080/api/chat/stream");

				if (!response.body) {
					throw new Error("Response body is null");
				}

				const reader = response.body.getReader();
				const decoder = new TextDecoder();
				let accumulatedMessage = "";

				while (true) {
					const { done, value } = await reader.read();

					if (done) {
						break;
					}

					const chunk = decoder.decode(value, { stream: true });
					accumulatedMessage += chunk;

					// Update the last message (assistant message) with accumulated content
					setMessages((prev) => {
						const newMessages = [...prev];
						// Find the last assistant message and update it
						const lastIndex = newMessages.length - 1;
						if (lastIndex >= 0 && newMessages[lastIndex].role === "assistant") {
							newMessages[lastIndex] = {
								role: "assistant",
								content: accumulatedMessage,
							};
						}
						return newMessages;
					});
				}
			} catch (error) {
				console.error("Error streaming chat response:", error);
				// Update the last message with error indication
				setMessages((prev) => {
					const newMessages = [...prev];
					const lastIndex = newMessages.length - 1;
					if (lastIndex >= 0 && newMessages[lastIndex].role === "assistant") {
						newMessages[lastIndex] = {
							role: "assistant",
							content: "Sorry, there was an error processing your message.",
						};
					}
					return newMessages;
				});
			}
		}
	};

	return (
		<div className="p-8 max-w-2xl mx-auto">
			<h1 className="text-3xl font-bold mb-6">
				Chatbot (RSC with Client Components)
			</h1>
			<p className="text-gray-600 mb-4">
				This page demonstrates mixing Server Components with interactive client
				components.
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
	);
}
