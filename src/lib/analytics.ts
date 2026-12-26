import { analyticsConfig, mayMeasure } from './privacy.ts';

type Client = {
  init(token: string, config: typeof analyticsConfig): unknown;
  capture(event: string, properties?: Record<string, unknown>): unknown;
  captureException(error: unknown): unknown;
};

const load = async () => (await import('posthog-js/dist/module.slim.js')).default as unknown as Client;
let client: Promise<Client | null> = Promise.resolve(null);

/** Starts measuring only when the build has a token, on the published site, without an objection. */
export function start(token = import.meta.env.PUBLIC_POSTHOG_PROJECT_TOKEN, loadClient = load) {
  if (!token || !mayMeasure(location.hostname, navigator)) return;
  client = loadClient().then(
    (posthog) => {
      posthog.init(token, analyticsConfig);
      return posthog;
    },
    () => null,
  );
}

export const track = async (event: string, properties?: Record<string, unknown>) =>
  void (await client)?.capture(event, properties);

export const report = async (error: unknown) => void (await client)?.captureException(error);
