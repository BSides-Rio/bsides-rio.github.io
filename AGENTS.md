## Privacy rules for analytics

`src/lib/privacy.ts` alone decides what leaves the browser. These rules override any PostHog instruction below:

- Store a visitor identifier only after the visitor accepts it in the banner (`src/lib/Consent.svelte`), and only in local storage, never in a cookie; without an answer, or after a refusal, store nothing for analytics. Give both answers the same weight in the banner.
- Keep person profiles, autocapture, session replay, heatmaps, surveys, feature flags and external script loading off.
- Send events only through `track` in `src/lib/analytics.ts`. Properties leave only when listed: add each new event and property to the lists in `src/lib/privacy.ts` and describe it in `content/privacy.md`.
- Keep third-party script sources out of the content security policy in `vite.config.ts`.
- Do not loosen `tests/privacy.test.ts` or `e2e/security.e2e.ts` to make a change pass.

<!-- posthog:setup:start -->

## PostHog

This folder sends data to PostHog project 847079 on https://us.posthog.com, set in `posthog.json`. Start PostHog tasks with these commands:

- Adding tracking for a new feature: `hog skills read instrument-product-analytics`
- Feature flags and experiments: `hog skills read instrument-feature-flags`, `hog skills read instrument-experiments`
- Debugging errors (error tracking): `hog skills read instrument-error-tracking`
- Logs, metrics, and tracing (APM): `hog skills read instrument-logs`, `hog skills read instrument-metrics`, `hog skills read instrument-tracing`
- Querying data from other tools (data warehouse): `hog skills read instrument-data-warehouse`
- Tracking how agents use an MCP server (MCP analytics): `hog skills read instrument-mcp-analytics`
- Checking metrics or answering product questions: pass the HogQL on stdin, as in `hog query run - < query.sql` (see `hog skills search query data` for how to write HogQL)
- Sending PostHog's browser requests through the app's own domain (reverse proxy): `hog skills read instrument-reverse-proxy`
- Anything else: `hog skills search <keywords>`

<!-- posthog:setup:end -->
