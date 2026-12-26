import type { CaptureResult, PostHogConfig } from 'posthog-js';

export const SITE_HOST = 'bsides.rio.br';
export const ANALYTICS_ORIGIN = 'https://us.i.posthog.com';

const EVENTS = [
  '$pageview',
  'cta_link_clicked',
  'sponsor_link_clicked',
  'secret_cat_found',
  'game_started',
  'game_stage_cleared',
  'game_won',
  'game_lost',
];
/** The only properties without a `$` that may leave: ours, and the campaign tags of the link that brought the visitor. */
const OWN_PROPERTIES = [
  'token',
  'distinct_id',
  'title',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'link_url',
  'tone',
  'sponsor_name',
  'sponsor_tier',
  'level',
  'score',
  'recovered',
  'lives',
];
/** Client defaults that counting visits does not need. Cookieless ingestion needs `$raw_user_agent`, `$host` and `$timezone`. */
const UNNEEDED = [
  '$referrer',
  '$referring_domain',
  '$browser_language',
  '$browser_language_prefix',
  '$timezone_offset',
  '$screen_height',
  '$screen_width',
  '$viewport_height',
  '$viewport_width',
];
/** With the cookie, the client repeats where the visit and the visitor first came from, ad identifiers included. */
const UNNEEDED_FAMILIES = ['$session_entry_', '$initial_'];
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

const mayLeave = (property: string) =>
  property.startsWith('$')
    ? !UNNEEDED.includes(property) && !UNNEEDED_FAMILIES.some((family) => property.startsWith(family))
    : OWN_PROPERTIES.includes(property);

/** Last stop before the network: unknown events and properties never leave the browser. */
export function filterEvent(event: CaptureResult | null): CaptureResult | null {
  if (!event || !EVENTS.includes(event.event)) return null;
  const properties = Object.entries(event.properties)
    .filter(([property]) => mayLeave(property))
    .map(([property, value]) => [property, redactDeep(value)]);
  return {
    uuid: event.uuid,
    event: event.event,
    timestamp: event.timestamp,
    properties: Object.fromEntries(properties),
  };
}

export const analyticsConfig = {
  api_host: ANALYTICS_ORIGIN,
  cookieless_mode: 'on_reject',
  opt_out_capturing_by_default: true,
  opt_out_persistence_by_default: true,
  cross_subdomain_cookie: false,
  secure_cookie: true,
  cookie_expiration: 180,
  persistence: 'cookie',
  person_profiles: 'never',
  respect_dnt: true,
  autocapture: false,
  capture_pageview: false,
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
  before_send: filterEvent,
} satisfies Partial<PostHogConfig>;

type Visitor = Pick<Navigator, 'doNotTrack'> & { globalPrivacyControl?: boolean };

/** Only the published site measures visits, and only for visitors who did not object. */
export const mayMeasure = (host: string, visitor: Visitor) =>
  host === SITE_HOST && visitor.doNotTrack !== '1' && visitor.globalPrivacyControl !== true;
