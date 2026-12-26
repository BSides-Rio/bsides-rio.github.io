import type { CaptureResult, PostHogConfig } from 'posthog-js';

export const SITE_HOST = 'bsides.rio.br';
export const ANALYTICS_ORIGIN = 'https://us.i.posthog.com';

const EVENTS = [
  '$pageview',
  '$exception',
  'cta_link_clicked',
  'sponsor_link_clicked',
  'secret_cat_found',
  'game_started',
  'game_stage_cleared',
  'game_won',
  'game_lost',
];
const gameAddress = /\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const siteAddress = /(bsides\.rio\.br[^\s?#"']*|^\/[^\s?#"']*)[?#][^\s"']*/g;

/** Hides the unlisted game address and drops query strings and fragments. */
export const redact = (text: string) => text.replace(siteAddress, '$1').replace(gameAddress, '/[game]');

function redactDeep(value: unknown): unknown {
  if (typeof value === 'string') return redact(value);
  if (Array.isArray(value)) return value.map(redactDeep);
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, redactDeep(item)]));
  return value;
}

/** Last stop before the network: unknown events never leave the browser. */
export function filterEvent(event: CaptureResult | null): CaptureResult | null {
  if (!event || !EVENTS.includes(event.event)) return null;
  const { uuid, event: name, timestamp, properties } = event;
  return {
    uuid,
    event: name,
    timestamp,
    properties: redactDeep(properties) as CaptureResult['properties'],
  };
}

export const analyticsConfig = {
  api_host: ANALYTICS_ORIGIN,
  cookieless_mode: 'always',
  person_profiles: 'never',
  respect_dnt: true,
  autocapture: false,
  capture_pageview: 'history_change',
  capture_pageleave: false,
  capture_heatmaps: false,
  capture_dead_clicks: false,
  capture_performance: false,
  capture_exceptions: false,
  disable_session_recording: true,
  disable_surveys: true,
  disable_external_dependency_loading: true,
  advanced_disable_flags: true,
  save_referrer: false,
  property_denylist: [
    '$referrer',
    '$initial_referrer',
    '$screen_height',
    '$screen_width',
    '$viewport_height',
    '$viewport_width',
  ],
  before_send: filterEvent,
} satisfies Partial<PostHogConfig>;

type Visitor = Pick<Navigator, 'doNotTrack'> & { globalPrivacyControl?: boolean };

/** Only the published site measures visits, and only for visitors who did not object. */
export const mayMeasure = (host: string, visitor: Visitor) =>
  host === SITE_HOST && visitor.doNotTrack !== '1' && visitor.globalPrivacyControl !== true;
