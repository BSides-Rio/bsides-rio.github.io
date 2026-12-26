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
const CLIENT_PROPERTIES = [
  '$os',
  '$os_version',
  '$browser',
  '$browser_version',
  '$device_type',
  '$raw_user_agent',
  '$timezone',
  '$current_url',
  '$host',
  '$pathname',
  '$lib',
  '$lib_version',
  '$insert_id',
  '$time',
  '$cookieless_mode',
  '$device_id',
  '$session_id',
  '$window_id',
  '$is_identified',
  '$process_person_profile',
  '$prev_pageview_pathname',
  '$prev_pageview_duration',
  '$prev_pageview_last_scroll',
  '$prev_pageview_last_scroll_percentage',
  '$prev_pageview_max_scroll',
  '$prev_pageview_max_scroll_percentage',
  '$prev_pageview_last_content',
  '$prev_pageview_last_content_percentage',
  '$prev_pageview_max_content',
  '$prev_pageview_max_content_percentage',
];
export const ALLOWED_PROPERTIES = [...OWN_PROPERTIES, ...CLIENT_PROPERTIES];
const ALLOWED = new Set(ALLOWED_PROPERTIES);
const gameAddress = /\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const siteAddress = /(bsides\.rio\.br[^\s?#]*|^\/[^\s?#]*)[?#]\S*/g;

export const redact = (text: string) => text.replace(siteAddress, '$1').replace(gameAddress, '/[game]');

function redactDeep(value: unknown): unknown {
  if (typeof value === 'string') return redact(value);
  if (Array.isArray(value)) return value.map(redactDeep);
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, redactDeep(item)]));
  return value;
}

export function filterEvent(event: CaptureResult | null): CaptureResult | null {
  if (!event || !EVENTS.includes(event.event)) return null;
  const properties = Object.entries(event.properties)
    .filter(([property]) => ALLOWED.has(property))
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
  persistence: 'localStorage',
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
  save_campaign_params: false,
  before_send: filterEvent,
} satisfies Partial<PostHogConfig>;

type Visitor = Pick<Navigator, 'doNotTrack'> & { globalPrivacyControl?: boolean };

export const mayMeasure = (host: string, visitor: Visitor) =>
  host === SITE_HOST && visitor.doNotTrack !== '1' && visitor.globalPrivacyControl !== true;
