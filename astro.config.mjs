import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

export default defineConfig({
	site: "https://delhirealestatedevelopers.in",
	output: "server",
	adapter: cloudflare(),
	trailingSlash: "ignore",
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			// No media storage: R2 needs a payment method, and every image ships in public/ instead.
		}),
	],
	devToolbar: { enabled: false },
});
