import puppeteer from "puppeteer";
import { startFlow } from "lighthouse";
import { writeFileSync } from "fs";
import { join } from "path";

// --- Configuration ---
const NUM_RUNS = 15; // Number of times to run the test for each route to get a median
const BASE_URL_ARG = "--url=";

// Standard throttling settings to simulate real-world conditions
const THROTTLING_SETTINGS = {
	rttMs: 40,
	throughputKbps: 10 * 1024, // 10 Mbps
	cpuSlowdownMultiplier: 4,
};

// Product ID to use for product detail page tests (assumes at least one product exists)
const TEST_PRODUCT_ID = "1";

// --- Interfaces ---
interface RunResult {
	lcp: number;
	cls: number;
	inp: number;
	tbt: number;
	performanceScore: number;
	seoScore: number;
}

interface FinalResult {
	route: string;
	strategy: string;
	lcp: string;
	cls: string;
	inp: string;
	performanceScore: number;
	seoScore: number;
	interactivityGap: string;
	error?: string;
}

interface TestRoute {
	name: string;
	path: string;
	strategy: string;
	interactionSelector: string;
	interactionValidationSelector: string;
}

const TEST_SUITE: TestRoute[] = [
	// Catalogue pages
	{
		name: "Catalogue",
		path: "/catalogue-csr",
		strategy: "CSR (Client-Side Rendering)",
		interactionSelector: "#add-to-cart-button",
		interactionValidationSelector: ".add-to-cart-success-indicator",
	},
	{
		name: "Catalogue",
		path: "/catalogue-ssr",
		strategy: "SSR (Server-Side Rendering)",
		interactionSelector: "#add-to-cart-button",
		interactionValidationSelector: ".add-to-cart-success-indicator",
	},
	{
		name: "Catalogue",
		path: "/catalogue-rsc",
		strategy: "RSC (React Server Components)",
		interactionSelector: "#add-to-cart-button",
		interactionValidationSelector: ".add-to-cart-success-indicator",
	},
	// Product Detail pages
	{
		name: "Product Detail",
		path: `/product-detail-csr/${TEST_PRODUCT_ID}`,
		strategy: "CSR (Client-Side Rendering)",
		interactionSelector: "#write-review-button",
		interactionValidationSelector: "[role='dialog']",
	},
	{
		name: "Product Detail",
		path: `/product-detail-ssr/${TEST_PRODUCT_ID}`,
		strategy: "SSR (Server-Side Rendering)",
		interactionSelector: "#write-review-button",
		interactionValidationSelector: "[role='dialog']",
	},
	{
		name: "Product Detail",
		path: `/product-detail-rsc/${TEST_PRODUCT_ID}`,
		strategy: "RSC (React Server Components)",
		interactionSelector: "#write-review-button",
		interactionValidationSelector: "[role='dialog']",
	},
	// Chatbot pages
	{
		name: "Chatbot",
		path: "/chatbot-csr",
		strategy: "CSR (Client-Side Rendering)",
		interactionSelector: "#send-button",
		interactionValidationSelector: "#chat-message-response",
	},
	{
		name: "Chatbot",
		path: "/chatbot-ssr",
		strategy: "SSR (Server-Side Rendering)",
		interactionSelector: "#send-button",
		interactionValidationSelector: "#chat-message-response",
	},
	{
		name: "Chatbot",
		path: "/chatbot-rsc",
		strategy: "RSC (React Server Components)",
		interactionSelector: "#send-button",
		interactionValidationSelector: "#chat-message-response",
	},
];

// --- Helper Functions ---
const calculateMedian = (arr: number[]): number => {
	const sorted = [...arr].sort((a, b) => a - b);
	const mid = Math.floor(sorted.length / 2);
	return sorted.length % 2 !== 0
		? sorted[mid]
		: (sorted[mid - 1] + sorted[mid]) / 2;
};

// --- Main Test Runner ---
(async () => {
	const args = process.argv.slice(2);
	const urlArg = args.find((arg) => arg.startsWith(BASE_URL_ARG));

	if (!urlArg) {
		console.error(
			`Error: Please provide a base URL with ${BASE_URL_ARG}<base-url>`
		);
		process.exit(1);
	}

	const baseUrl = urlArg.split("=")[1].replace(/\/$/, "");
	console.log(`Running Lighthouse tests for all page types`);
	console.log(`Base URL: ${baseUrl}`);
	console.log(`Runs per route: ${NUM_RUNS}\n`);

	const browser = await puppeteer.launch({
		headless: "new",
		args: ["--no-sandbox", "--disable-setuid-sandbox"],
	});

	const finalResults: FinalResult[] = [];

	for (const route of TEST_SUITE) {
		const fullUrl = `${baseUrl}${route.path}`;
		const runResults: RunResult[] = []; // Store numeric results for each run
		console.log(`Testing: ${fullUrl} (${route.strategy})...`);

		for (let i = 0; i < NUM_RUNS; i++) {
			const page = await browser.newPage();
			try {
				const client = await page.target().createCDPSession();
				await Promise.all([
					client.send("Network.enable"),
					client.send("Emulation.setCPUThrottlingRate", {
						rate: THROTTLING_SETTINGS.cpuSlowdownMultiplier,
					}),
					client.send("Network.emulateNetworkConditions", {
						offline: false,
						downloadThroughput: (THROTTLING_SETTINGS.throughputKbps * 1024) / 8,
						uploadThroughput: (THROTTLING_SETTINGS.throughputKbps * 1024) / 8,
						latency: THROTTLING_SETTINGS.rttMs,
					}),
				]);

				const flow = await startFlow(page, {
					name: `${route.name} Test - ${route.strategy} - Run ${i + 1}`,
				});

				await flow.navigate(fullUrl, { name: "Initial Load" });

				const interactionName =
					route.name === "Chatbot"
						? "Send Message Interaction"
						: "Add to Cart Interaction";
				await flow.startTimespan({ name: interactionName });

				const interactionElement = await page.waitForSelector(
					route.interactionSelector,
					{ timeout: 30000 }
				);
				if (!interactionElement)
					throw new Error(
						`Could not find interaction selector: ${route.interactionSelector}`
					);

				if (route.name === "Chatbot") {
					await page.type("input[type='text']", "Test message");
				}

				await interactionElement.click();

				await page.waitForSelector(route.interactionValidationSelector, {
					visible: true,
					timeout: 30000,
				});
				await flow.endTimespan();

				const result = await flow.createFlowResult();

				const loadStep = result.steps.find(
					(s: any) => s.name === "Initial Load"
				);
				const interactionStep = result.steps.find(
					(s: any) => s.name === interactionName
				);

				if (!loadStep || !interactionStep) {
					throw new Error("Could not find required steps in flow result");
				}

				// Calculate metrics for EACH run using numeric values
				const lcpValue =
					loadStep.lhr.audits["largest-contentful-paint"]?.numericValue || 0;
				const tbtValue =
					loadStep.lhr.audits["total-blocking-time"]?.numericValue || 0;

				runResults.push({
					lcp: lcpValue,
					cls:
						loadStep.lhr.audits["cumulative-layout-shift"]?.numericValue || 0,
					inp:
						interactionStep.lhr.audits["interaction-to-next-paint"]
							?.numericValue || 0,
					tbt: tbtValue,
					performanceScore:
						(loadStep.lhr.categories.performance.score || 0) * 100,
					seoScore: (loadStep.lhr.categories.seo?.score || 0) * 100,
				});
				process.stdout.write(`  ✓ Run ${i + 1} complete\n`);
			} catch (error) {
				console.error(`  ✗ Error on run ${i + 1} for ${fullUrl}:`, error);
			} finally {
				await page.close();
			}
		}

		// Calculate median for ALL metrics, including TBT (interactivity gap)
		if (runResults.length > 0) {
			const medianLcp = calculateMedian(runResults.map((r) => r.lcp));
			const medianCls = calculateMedian(runResults.map((r) => r.cls));
			const medianInp = calculateMedian(runResults.map((r) => r.inp));
			const medianTbt = calculateMedian(runResults.map((r) => r.tbt));
			const medianScore = calculateMedian(
				runResults.map((r) => r.performanceScore)
			);
			const medianSeoScore = calculateMedian(runResults.map((r) => r.seoScore));

			finalResults.push({
				route: route.path,
				strategy: route.strategy,
				lcp: `${(medianLcp / 1000).toFixed(2)} s`, // Convert from ms to s
				cls: `${medianCls.toFixed(3)}`,
				inp: `${medianInp.toFixed(0)} ms`,
				performanceScore: Math.round(medianScore),
				seoScore: Math.round(medianSeoScore),
				interactivityGap: `${medianTbt.toFixed(0)} ms`,
			});
		} else {
			finalResults.push({
				route: route.path,
				strategy: route.strategy,
				lcp: "Error",
				cls: "Error",
				inp: "Error",
				performanceScore: 0,
				seoScore: 0,
				interactivityGap: "N/A",
				error: "All runs failed",
			});
		}
	}

	await browser.close();

	// Display comparison table
	console.log(`\n${"=".repeat(140)}`);
	console.log(
		`PERFORMANCE COMPARISON - All Page Types (Median of ${NUM_RUNS} runs)`
	);
	console.log("=".repeat(140));
	console.log(
		"Route".padEnd(45) +
			"Strategy".padEnd(30) +
			"LCP".padEnd(12) +
			"CLS".padEnd(10) +
			"INP".padEnd(10) +
			"SEO".padEnd(8) +
			"TBT".padEnd(12) +
			"Score"
	);
	console.log("-".repeat(140));

	for (const result of finalResults) {
		const errorIndicator = result.error ? " (ERROR)" : "";
		console.log(
			result.route.padEnd(45) +
				(result.strategy + errorIndicator).padEnd(30) +
				result.lcp.padEnd(12) +
				result.cls.padEnd(10) +
				result.inp.padEnd(10) +
				(result.error ? "N/A" : result.seoScore.toString()).padEnd(8) +
				result.interactivityGap.padEnd(12) +
				(result.error ? "N/A" : result.performanceScore.toString())
		);
	}
	console.log("-".repeat(140));

	writeFileSync(
		join(process.cwd(), "test-results.json"),
		JSON.stringify(finalResults, null, 2)
	);
	console.log("\nResults saved to test-results.json");
})();
