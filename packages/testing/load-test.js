import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
	stages: [
		{ duration: "30s", target: 20 }, // Ramp up to 20 virtual users over 30 seconds
		{ duration: "2m", target: 20 }, // Hold at 20 virtual users for 2 minutes
		{ duration: "30s", target: 0 }, // Ramp down to 0 virtual users over 30 seconds
	],
};

export default function () {
	try {
		const response = http.get("http://localhost:8080/api/data/catalogue");

		// Check if request was successful and track metrics
		check(response, {
			"status is 200": (r) => r.status === 200,
			"response time < 500ms": (r) => r.timings.duration < 500,
			"response time < 1000ms": (r) => r.timings.duration < 1000,
		});

		if (response.status !== 200) {
			console.error(`Request failed with status ${response.status}`);
		}
	} catch (error) {
		console.error("Connection error:", error.message);
	}

	sleep(1); // Wait 1 second between requests
}
