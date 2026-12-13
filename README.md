# BSides Rio 2027

Use Node.js 22.18 or later in the 22.x series. Run `npm ci` and `npm run dev`.

## Editing content

Edit the five Portuguese Markdown files in `content/`. Each file starts with Jekyll-compatible YAML front matter. Use `title` for the heading, `links` for buttons, and Markdown for the body. Keep the existing permalinks to preserve shared URLs. A page with a `summary` shows the summary next to the illustration and the full article below.

Edit navigation, the event date, countdown labels and shared interface text in `content/ui.json`. Place matching day and night artwork in `static/images/2027/`. The two previous editions live in `static/2025/` and `static/2026/`.

## Building and publishing

SvelteKit renders the Markdown to static HTML. The build needs no Ruby or Jekyll installation. TypeScript components live in `src/lib/`, page templates in `src/routes/`, and global SCSS in `src/styles/`.

Run `npm run check`, then `npm run build` and `npm run preview`. Vite minifies JavaScript and compiled CSS. The last build step minifies HTML, inline scripts, inline styles and archived CSS in `build/`. Svelte hydration markers must remain in the output.

Push to `main` to publish through GitHub Actions. Keep the Pages source set to GitHub Actions.

## Tests

Run `npm test` for the Vitest suite or `npm run coverage` for a report in `coverage/index.html`. Tests exercise the Markdown renderer, routes, archive links, countdown, menu, theme, parallax and pigeon interaction.

The deployment workflow checks types and runs the suite before building. Coverage includes TypeScript and Svelte files under `src/`. The minimums are 85% for lines, statements and functions, and 70% for branches.

## Unlisted game

Each production build generates one new UUID v4 path. Previous paths serve a standalone noindex notice with HTTP 200. The notice never reveals the next URL. Reusing an existing artifact retains its UUID. The game has a noindex directive and no public navigation link. A shared URL still works for anyone until the next deployment.

Keep the local `game-history.json` outside the published directory. Pages restores this file from the previous successful run and saves it as a separate artifact for 90 days. Back it up before expiration if deployments are infrequent. A missing artifact stops the build to preserve existing links.

Run `npm run game:url` after a local build. Use `npm run game:url -- --published` with GitHub CLI and tar to read the URL from the latest successful Pages artifact while GitHub retains it. The command downloads the artifact temporarily. Save the link before the artifact expires.
