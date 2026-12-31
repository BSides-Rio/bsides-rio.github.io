# BSides Rio 2027

Use Node.js 22.18 or later in the 22.x series. Run `npm ci` and `npm run dev`.

## Editing content

Edit the six Portuguese Markdown files in `content/`. Each file starts with Jekyll-compatible YAML front matter. Use `title` for the heading, `links` for buttons, and Markdown for the body. Keep the existing permalinks to preserve shared URLs. A page with a `summary` shows the summary next to the illustration and the full article below.

Sponsors, supporting communities and the producer are listed in `content/backers.json`, with their logos in `static/images/backers/`. Edit navigation, the event date, countdown labels and shared interface text in `content/ui.json`. The artist credit, the painted wall rows and the cat easter egg live in the front matter of `content/home.md`. The two previous editions live in `static/2025/` and `static/2026/`.

## Artwork

The official BSides Rio artwork, by João Antunes Jr. ([@antunesketch_](https://www.instagram.com/antunesketch_/); the event is produced by Hekate), drives the whole site. `scripts/art-layers.py` turns the artist's background and foreground exports into four depth layers (`sky`, `street`, `facade`, `hero`) in `static/images/hekate/`. The foreground becomes `hero` with its original transparency. The background is cut into the other three, and the area hidden behind each front layer is filled so the parallax never reveals holes. Each layer is saved as AVIF, with WebP for older browsers. The script also writes the social sharing image (`og.jpg`) and the blurred `backdrop.webp`.

The source files stay out of Git in `artes/`, because the PSDs exceed GitHub's 100 MB file limit. After replacing them, install `numpy` and `pillow` (11.3 or later, for AVIF) and run:

```sh
python3 scripts/art-layers.py artes/BSIDES2027_BG_A.png artes/BSIDES2027_PP_V.png static/images/hekate
```

`src/lib/art.ts` holds the layer depths, the reusable framings (`spots`) and the animated lights (`effects`) in the artwork's native pixels. `Scene` stacks the layers and frames any region; `ArtPanel` wraps it as a comic panel; `parallax` publishes pointer and scroll position as CSS variables.

## Building and publishing

SvelteKit renders the Markdown to static HTML. The build needs no Ruby or Jekyll installation. TypeScript components live in `src/lib/`, page templates in `src/routes/`, and global SCSS in `src/styles/`.

Run `npm run check`, then `npm run build` and `npm run preview`. Vite minifies JavaScript and compiled CSS. The last build step minifies the archived CSS in `build/`. HTML is published as SvelteKit renders it, so the script hashes in its content security policy stay valid. Svelte hydration markers must remain in the output.

Push to `main` to publish through GitHub Actions. Keep the Pages source set to GitHub Actions.

## Tests

Run `npm test` for the Vitest suite or `npm run coverage` for a report in `coverage/index.html`. Tests exercise the Markdown renderer, routes, archive links, countdown, menu, artwork scene, parallax and cat interaction.

Run `npm run mutation` for Stryker mutation testing of the TypeScript modules (`src/params.ts`, `src/lib/*.ts`, the content reader and the game engine). The run fails below a 98% mutation score.

Run `npm run build` and then `npm run e2e` for the Playwright end-to-end tests. They open the production build in a desktop and a phone viewport and check every page for script errors, broken images and sideways scroll, plus the artwork framing, the menu, the sponsors wall, the countdown and the cat secret. Run `npx playwright install chromium` once, or set `CHROMIUM_PATH` to a browser you already have.

The end-to-end run has three suites. `site.e2e.ts` covers behavior. `ux.e2e.ts` (`npm run test:ux`) covers accessibility with axe, keyboard use, touch targets, reduced motion and the download budget. `ui.e2e.ts` (`npm run test:ui`) covers image formats, fonts, layer alignment and the layout from 320 to 1920 pixels.

Run `npm run lint` for Prettier, ESLint and Stylelint. ESLint rejects JavaScript files and Svelte blocks that are not `lang="ts"` and `lang="scss"`: code is TypeScript and styles are Sass. Run `npm run lint:html` after a build to check the generated HTML with html-validate.

### Quality gates

The workflow runs on every push to `main` and on every pull request. The site is only deployed when all of these pass:

| Gate                  | Command                       | Requirement                                     |
| --------------------- | ----------------------------- | ----------------------------------------------- |
| Dependencies          | `npm audit --audit-level=low` | no known vulnerabilities                        |
| Lint                  | `npm run lint`                | no formatting, ESLint or Stylelint errors       |
| Types                 | `npm run check`               | no svelte-check errors                          |
| HTML                  | `npm run lint:html`           | no html-validate errors in the build            |
| Unit tests            | `npm run coverage`            | all pass; minimums below                        |
| End-to-end, UX and UI | `npm run e2e`                 | all pass on desktop and phone against the build |
| Mutation              | `npm run mutation`            | mutation score of at least 98%                  |

Raise the minimums in `vitest.config.ts` and `stryker.config.json` as the suite grows; do not lower them to make a change pass. Coverage includes TypeScript and Svelte files under `src/`. The minimums are 95% lines, 94% statements, 96% functions and 74% branches overall. The TypeScript modules and the shared components in `src/lib/` require 100% of lines, statements and functions.

## Analytics and privacy

PostHog counts visits, clicks on buttons and sponsors, the cat secret and the game. `src/lib/privacy.ts` holds the settings and the list of allowed events. It stores a visitor identifier, in local storage and never in a cookie, only after the visitor accepts it in the banner (`src/lib/Consent.svelte`); without an answer, or after a refusal, it counts visits and stores nothing. It records no screens and creates no profiles. It removes query strings, ad click identifiers and the unlisted game address before sending. Nothing is sent from a local copy, or when the visitor turns on Do Not Track or Global Privacy Control.

The build reads `PUBLIC_POSTHOG_PROJECT_TOKEN`. Set it under Settings → Secrets and variables → Actions → Variables. Without it, analytics stays off. In the PostHog project, turn on cookieless mode, or PostHog discards every event, and turn on Discard IP data. Events go through `track` in `src/lib/analytics.ts`. When you add an event or a property, add it to the lists in `src/lib/privacy.ts` and to `content/privacy.md`, or it never leaves the browser.

## Security

`vite.config.ts` sets a content security policy that denies everything by default, allows inline scripts only by hash and requires Trusted Types. Wrap any `{@html}` in `trusted()`. GitHub Pages cannot send custom headers, so the policy lives in a meta tag and cannot block framing by other sites.

`.github/workflows/security.yml` runs Gitleaks, CodeQL, zizmor and Dependency Review before each deploy. `e2e/security.e2e.ts` checks the policy and the analytics limits in a browser. The archived editions load Tailwind from jsDelivr with a subresource integrity hash, so a changed file is refused. See [SECURITY.md](SECURITY.md) to report a vulnerability.

## Unlisted game

Each production build generates one new UUID v4 path. Previous paths serve a standalone noindex notice with HTTP 200. The notice never reveals the next URL. Reusing an existing artifact retains its UUID. The game has a noindex directive and no public navigation link. A shared URL still works for anyone until the next deployment.

Keep the local `game-history.json` outside the published directory. Pages restores this file from the previous successful run and saves it as a separate artifact for 90 days. Back it up before expiration if deployments are infrequent. A missing artifact stops the build to preserve existing links.

Run `npm run game:url` after a local build. Use `npm run game:url -- --published` with GitHub CLI and tar to read the URL from the latest successful Pages artifact while GitHub retains it. The command downloads the artifact temporarily. Save the link before the artifact expires.
