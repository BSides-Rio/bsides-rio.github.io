# BSides Rio 2027

Use Node.js 22.18 or later in the 22.x series. Run `npm ci` and `npm run dev`.

## Editing content

Edit the five Portuguese Markdown files in `content/`. Each file starts with Jekyll-compatible YAML front matter. Use `title` for the heading, `links` for buttons, and Markdown for the body. Keep the existing permalinks to preserve shared URLs. A page with a `summary` shows the summary next to the illustration and the full article below.

Sponsors, supporting communities and the producer are listed in `content/backers.json`, with their logos in `static/images/backers/`. Edit navigation, the event date, countdown labels and shared interface text in `content/ui.json`. The artist credit, the painted wall rows and the cat easter egg live in the front matter of `content/home.md`. The two previous editions live in `static/2025/` and `static/2026/`.

## Artwork

The official BSides Rio artwork, by João Antunes Jr. ([@antunesketch_](https://www.instagram.com/antunesketch_/); the event is produced by Hekate), drives the whole site. `scripts/art-layers.py` cuts it into four depth layers (`sky`, `street`, `facade`, `hero`) in `static/images/hekate/` and fills the area hidden behind each front layer, so the parallax never reveals holes. Run `python3 scripts/art-layers.py art.jpg static/images/hekate` after replacing the artwork.

`src/lib/art.ts` holds the layer depths, the reusable framings (`spots`) and the animated lights (`effects`) in the artwork's native pixels. `Scene` stacks the layers and frames any region; `ArtPanel` wraps it as a comic panel; `parallax` publishes pointer and scroll position as CSS variables.

## Building and publishing

SvelteKit renders the Markdown to static HTML. The build needs no Ruby or Jekyll installation. TypeScript components live in `src/lib/`, page templates in `src/routes/`, and global SCSS in `src/styles/`.

Run `npm run check`, then `npm run build` and `npm run preview`. Vite minifies JavaScript and compiled CSS. The last build step minifies HTML, inline scripts, inline styles and archived CSS in `build/`. Svelte hydration markers must remain in the output.

Push to `main` to publish through GitHub Actions. Keep the Pages source set to GitHub Actions.

## Tests

Run `npm test` for the Vitest suite or `npm run coverage` for a report in `coverage/index.html`. Tests exercise the Markdown renderer, routes, archive links, countdown, menu, artwork scene, parallax and cat interaction.

Run `npm run mutation` for Stryker mutation testing of the TypeScript modules (`src/params.ts`, `src/lib/*.ts`, the content reader and the game engine). The run fails below a 95% mutation score.

Run `npm run build` and then `npm run e2e` for the Playwright end-to-end tests. They open the production build in a desktop and a phone viewport and check every page for script errors, broken images and sideways scroll, plus the artwork framing, the menu, the sponsors wall, the countdown and the cat secret. Run `npx playwright install chromium` once, or set `CHROMIUM_PATH` to a browser you already have.

Run `npm run lint` for Prettier and ESLint (with the Svelte and TypeScript plugins).

### Quality gates

The workflow runs on every push to `main` and on every pull request. The site is only deployed when all of these pass:

| Gate         | Command                       | Requirement                                                 |
| ------------ | ----------------------------- | ----------------------------------------------------------- |
| Dependencies | `npm audit --audit-level=low` | no known vulnerabilities                                    |
| Lint         | `npm run lint`                | no formatting or ESLint errors                              |
| Types        | `npm run check`               | no svelte-check errors                                      |
| Unit tests   | `npm run coverage`            | all pass; 92% lines, statements and functions, 72% branches |
| End-to-end   | `npm run e2e`                 | all pass on desktop and phone against the build             |
| Mutation     | `npm run mutation`            | mutation score of at least 95%                              |

Raise the minimums in `vitest.config.ts` and `stryker.config.json` as the suite grows; do not lower them to make a change pass. Coverage includes TypeScript and Svelte files under `src/`. The minimums are 92% for lines, statements and functions, and 72% for branches.

## Unlisted game

Each production build generates one new UUID v4 path. Previous paths serve a standalone noindex notice with HTTP 200. The notice never reveals the next URL. Reusing an existing artifact retains its UUID. The game has a noindex directive and no public navigation link. A shared URL still works for anyone until the next deployment.

Keep the local `game-history.json` outside the published directory. Pages restores this file from the previous successful run and saves it as a separate artifact for 90 days. Back it up before expiration if deployments are infrequent. A missing artifact stops the build to preserve existing links.

Run `npm run game:url` after a local build. Use `npm run game:url -- --published` with GitHub CLI and tar to read the URL from the latest successful Pages artifact while GitHub retains it. The command downloads the artifact temporarily. Save the link before the artifact expires.
