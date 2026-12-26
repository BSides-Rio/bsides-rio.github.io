import type { CaptureResult } from 'posthog-js';
import { describe, expect, it } from 'vitest';
import {
  ALLOWED_PROPERTIES,
  analyticsConfig,
  filterEvent,
  mayMeasure,
  redact,
} from '../src/lib/privacy.ts';

const game = '123e4567-e89b-42d3-a456-426614174000';
const event = (name: string, properties: Record<string, unknown> = {}) =>
  ({ uuid: 'id', event: name, timestamp: 't', properties, $set: { a: 1 } }) as unknown as CaptureResult;
const sent = (properties: Record<string, unknown>) =>
  filterEvent(event('$pageview', properties))!.properties;

describe('redact', () => {
  it.each([
    [`https://bsides.rio.br/${game}/`, 'https://bsides.rio.br/[game]/'],
    [`/${game.toUpperCase()}`, '/[game]'],
    ['https://bsides.rio.br/contato.html?email=a@b.c#x', 'https://bsides.rio.br/contato.html'],
    ['http://bsides.rio.br/?a=1', 'http://bsides.rio.br/'],
    ['bsides.rio.br/a#b', 'bsides.rio.br/a'],
    ['/schedule.html?utm=1', '/schedule.html'],
    [`at run (https://bsides.rio.br/${game}/?a=1 x)`, 'at run (https://bsides.rio.br/[game]/ x)'],
    ['see /a?b here', 'see /a?b here'],
    ["https://bsides.rio.br/x'y?email=a@b.c", "https://bsides.rio.br/x'y"],
    ["https://bsides.rio.br/contato.html#it's-me=a@b.c", 'https://bsides.rio.br/contato.html'],
    ['Chrome', 'Chrome'],
    ['what? a / b #1', 'what? a / b #1'],
    [game, game],
  ])('turns %s into %s', (text, expected) => expect(redact(text)).toBe(expected));
});

describe('filterEvent', () => {
  it('drops nothing-events and events nobody approved', () => {
    expect(filterEvent(null)).toBeNull();
    for (const name of [
      '$autocapture',
      '$snapshot',
      '$identify',
      '$set',
      '$exception',
      '$$heatmap',
      'other',
    ])
      expect(filterEvent(event(name))).toBeNull();
  });

  it.each([
    '$pageview',
    'cta_link_clicked',
    'sponsor_link_clicked',
    'secret_cat_found',
    'game_started',
    'game_stage_cleared',
    'game_won',
    'game_lost',
  ])('keeps %s', (name) => expect(filterEvent(event(name))?.event).toBe(name));

  it('sends only the event itself, never person properties', () => {
    expect(filterEvent(event('game_won', { score: 7 }))).toEqual({
      uuid: 'id',
      event: 'game_won',
      timestamp: 't',
      properties: { score: 7 },
    });
  });

  it('redacts addresses at any depth', () => {
    const address = `/${game}/`;
    expect(
      sent({ $current_url: address, link_url: [{ file: address }], title: null, $is_identified: true }),
    ).toEqual({
      $current_url: '/[game]/',
      link_url: [{ file: '/[game]/' }],
      title: null,
      $is_identified: true,
    });
  });

  it('sends exactly the listed properties', () => {
    const everything = Object.fromEntries(ALLOWED_PROPERTIES.map((property) => [property, 1]));
    expect(sent({ ...everything, $unlisted: 1, unlisted: 1 })).toEqual(everything);
    expect([...ALLOWED_PROPERTIES].sort()).toEqual(
      [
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
      ].sort(),
    );
  });

  it.each([
    'fbclid',
    'gclid',
    'msclkid',
    'li_fat_id',
    'utm_content',
    'utm_term',
    'anything_new',
    '$anything_new',
    '$pageview_id',
    '$prev_pageview_id',
    '$last_posthog_reset',
    '$fbc',
    '$set',
    '$set_once',
    '$referrer',
    '$referring_domain',
    '$initial_referrer',
    '$initial_utm_source',
    '$session_entry_referrer',
    '$session_entry_referring_domain',
    '$session_entry_url',
    '$session_entry_fbclid',
    '$browser_language',
    '$browser_language_prefix',
    '$timezone_offset',
    '$screen_height',
    '$screen_width',
    '$viewport_height',
    '$viewport_width',
  ])('never sends %s', (property) => expect(sent({ [property]: 'x', score: 1 })).toEqual({ score: 1 }));
});

it('measures only on the published site and only without an objection', () => {
  const visitor = (doNotTrack: string | null, globalPrivacyControl?: boolean) => ({
    doNotTrack,
    globalPrivacyControl,
  });
  expect(mayMeasure('bsides.rio.br', visitor(null))).toBe(true);
  expect(mayMeasure('bsides.rio.br', visitor('0', false))).toBe(true);
  expect(mayMeasure('bsides.rio.br', visitor('1'))).toBe(false);
  expect(mayMeasure('bsides.rio.br', visitor(null, true))).toBe(false);
  expect(mayMeasure('localhost', visitor(null))).toBe(false);
});

it('keeps every tracking feature off, never uses cookies and stores nothing until the visitor accepts', () => {
  expect(analyticsConfig).toEqual({
    api_host: 'https://us.i.posthog.com',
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
  });
});
