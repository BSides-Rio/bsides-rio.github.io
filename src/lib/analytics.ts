import { forgetVisit, readChoice, saveChoice, type Choice } from './consent.ts';
import { analyticsConfig, mayMeasure } from './privacy.ts';

type Client = {
  init(token: string, config: typeof analyticsConfig): unknown;
  capture(event: string, properties?: Record<string, unknown>): unknown;
  opt_in_capturing(options: { captureEventName: false }): unknown;
  opt_out_capturing(): unknown;
};

const load = async () => (await import('posthog-js/dist/module.slim.js')).default as unknown as Client;
let ready!: (client: Client | null) => void;
const client = new Promise<Client | null>((resolve) => (ready = resolve));

/** Cookies only after "granted". Without an answer the client stays in its cookieless default. */
function apply(posthog: Client, choice: Choice | undefined) {
  if (choice === 'granted') posthog.opt_in_capturing({ captureEventName: false });
  if (choice === 'denied') {
    posthog.opt_out_capturing();
    forgetVisit();
  }
}

/** Starts measuring only when the build has a token, on the published site, without an objection. */
export async function start(token = import.meta.env.PUBLIC_POSTHOG_PROJECT_TOKEN, loadClient = load) {
  let posthog: Client | null = null;
  try {
    if (token && mayMeasure(location.hostname, navigator)) {
      posthog = await loadClient();
      posthog.init(token, analyticsConfig);
      apply(posthog, readChoice());
    }
  } catch {
    posthog = null;
  }
  ready(posthog);
}

/** The banner appears only where visits are measured: Do Not Track already answers it with a no. */
export const asksConsent = (token = import.meta.env.PUBLIC_POSTHOG_PROJECT_TOKEN) =>
  Boolean(token) && mayMeasure(location.hostname, navigator);

/** Remembers the answer to the banner and applies it at once. */
export async function answer(choice: Choice) {
  saveChoice(choice);
  await client.then((posthog) => posthog && apply(posthog, choice)).catch(() => {});
}

/** Events wait for `start`, so a click or a visit before the client loads still counts. */
export const track = async (event: string, properties?: Record<string, unknown>) =>
  void (await client)?.capture(event, properties);

/** Reads the address and the title now: the visitor may move on before the client loads. */
export const pageview = () =>
  track('$pageview', {
    $current_url: location.origin + location.pathname,
    $pathname: location.pathname,
    title: document.title,
  });
