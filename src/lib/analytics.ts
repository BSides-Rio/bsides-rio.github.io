import { forgetVisitor, readChoice, saveChoice, type Choice } from './consent.ts';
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

function apply(posthog: Client, choice: Choice | undefined) {
  if (choice === 'granted') posthog.opt_in_capturing({ captureEventName: false });
  if (choice === 'denied') {
    posthog.opt_out_capturing();
    forgetVisitor();
  }
}

export async function start(token = import.meta.env.PUBLIC_POSTHOG_PROJECT_TOKEN, loadClient = load) {
  let posthog: Client | null = null;
  try {
    if (token && mayMeasure(location.hostname, navigator)) {
      posthog = await loadClient();
      posthog.init(token, analyticsConfig);
      apply(posthog, readChoice());
    } else {
      forgetVisitor();
      forgetVisitor('__ph_');
    }
  } catch {
    posthog = null;
  }
  ready(posthog);
}

export const asksConsent = (token = import.meta.env.PUBLIC_POSTHOG_PROJECT_TOKEN) =>
  Boolean(token) && mayMeasure(location.hostname, navigator);

export async function answer(choice: Choice) {
  saveChoice(choice);
  await client.then((posthog) => posthog && apply(posthog, choice)).catch(() => {});
}

export const track = async (event: string, properties?: Record<string, unknown>) =>
  void (await client)?.capture(event, properties);

const CAMPAIGN_TAGS = ['utm_source', 'utm_medium', 'utm_campaign'];

export function pageview() {
  const query = new URLSearchParams(location.search);
  const campaign = CAMPAIGN_TAGS.flatMap((tag) => (query.has(tag) ? [[tag, query.get(tag)]] : []));
  return track('$pageview', {
    $current_url: location.origin + location.pathname,
    $pathname: location.pathname,
    title: document.title,
    ...Object.fromEntries(campaign),
  });
}
