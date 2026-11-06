import { describe, expect, it } from 'vitest';

import { normalizeRuleCatalog } from '@/domains/announcements/utils/rule-catalog';
import { createGroup, createLeaf } from '@/domains/announcements/utils/rule-tree';
import { RULE_CATALOG_RESPONSE } from '@/domains/announcements/__tests__/fixtures';

import {
  emptyRoute,
  emptyAction,
  getAnnouncementSchema,
  announcementDefaultValues,
  type AnnouncementFormValues,
} from '../schema';

// Messages are the translation keys themselves, so assertions read as the rule.
const t = (key: string) => key;
const ruleCatalog = normalizeRuleCatalog(RULE_CATALOG_RESPONSE);
const schema = getAnnouncementSchema(t, { ruleCatalog });

const valid: AnnouncementFormValues = {
  ...announcementDefaultValues,
  variant_type: 'INFO',
  description_markdown: 'متن **پررنگ** و [لینک](https://example.com) و [داخلی](/wallet)',
};

/** `field.path` → message for every issue the schema reports. */
const errorsOf = (patch: Partial<AnnouncementFormValues>) => {
  const result = schema.safeParse({ ...valid, ...patch });
  return result.success
    ? {}
    : Object.fromEntries(result.error.issues.map((i) => [i.path.join('.'), i.message]));
};

describe('announcement form validation', () => {
  it('accepts a minimal valid alert', () => {
    expect(errorsOf({})).toEqual({});
  });

  describe('content', () => {
    it('requires a variant and a description', () => {
      expect(errorsOf({ variant_type: '' })).toHaveProperty('variant_type', 'field-required');
      expect(errorsOf({ description_markdown: '   ' })).toHaveProperty(
        'description_markdown',
        'field-required'
      );
    });

    it('caps the title at 200 and the description at 5000 chars', () => {
      expect(errorsOf({ title: 'x'.repeat(201) })).toHaveProperty('title');
      expect(errorsOf({ description_markdown: 'x'.repeat(5001) })).toHaveProperty(
        'description_markdown',
        'announcement.errors.max-length'
      );
    });

    it.each(['<b>hi</b>', 'a <script>x</script>', 'x <img src=x onerror=1>'])(
      'rejects HTML: %s',
      (description_markdown) => {
        expect(errorsOf({ description_markdown })).toHaveProperty(
          'description_markdown',
          'announcement.errors.markdown-html'
        );
      }
    );

    it.each([
      '[x](http://example.com)',
      '[x](javascript:alert(1))',
      '[x](//evil.example)',
      '[x](data:text/html,hi)',
    ])('rejects link %s', (description_markdown) => {
      expect(errorsOf({ description_markdown })).toHaveProperty(
        'description_markdown',
        'announcement.errors.markdown-link'
      );
    });

    it('allows an image only on a modal', () => {
      expect(errorsOf({ image_file_uuid: 'f' })).toHaveProperty('image_file_uuid');
      expect(errorsOf({ announcement_type: 'MODAL', image_file_uuid: 'f' })).toEqual({});
    });
  });

  describe('actions', () => {
    const action = (command_type: string, command_params: Record<string, string> = {}) => ({
      ...emptyAction(),
      label: 'برو',
      command_type,
      command_params,
    });

    it('allows one action on an alert and two on a modal', () => {
      const two = [action('DISMISS'), action('OPEN_SUPPORT')];
      expect(errorsOf({ actions: two })).toHaveProperty(
        'actions',
        'announcement.errors.too-many-actions'
      );
      expect(errorsOf({ announcement_type: 'MODAL', actions: two })).toEqual({});
    });

    it('requires a label and a command', () => {
      const errors = errorsOf({ actions: [{ ...emptyAction(), label: ' ' }] });
      expect(errors).toHaveProperty('actions.0.label', 'field-required');
      expect(errors).toHaveProperty('actions.0.command_type', 'field-required');
    });

    it('checks NAVIGATE path and OPEN_EXTERNAL_LINK url params', () => {
      expect(errorsOf({ actions: [action('NAVIGATE', { path: '/deposit' })] })).toEqual({});
      expect(errorsOf({ actions: [action('NAVIGATE', { path: 'deposit' })] })).toHaveProperty(
        'actions.0.command_params.path',
        'announcement.errors.path-must-be-relative'
      );
      expect(
        errorsOf({ actions: [action('NAVIGATE', { path: '//evil.example' })] })
      ).toHaveProperty('actions.0.command_params.path');
      expect(
        errorsOf({ actions: [action('OPEN_EXTERNAL_LINK', { url: 'https://x.ir' })] })
      ).toEqual({});
      expect(
        errorsOf({ actions: [action('OPEN_EXTERNAL_LINK', { url: 'http://x.ir' })] })
      ).toHaveProperty('actions.0.command_params.url', 'announcement.errors.url-must-be-https');
    });
  });

  describe('schedule', () => {
    it('requires starts_at before expires_at', () => {
      const day = (d: number) => new Date(2026, 10, d, 10, 0);
      expect(errorsOf({ starts_at: day(2), expires_at: day(1) })).toHaveProperty(
        'expires_at',
        'date-end-before-start'
      );
      expect(errorsOf({ starts_at: day(1), expires_at: day(2) })).toEqual({});
    });

    it('needs both daily times or neither, and allows crossing midnight', () => {
      const at = (h: number) => new Date(2026, 0, 1, h, 0);
      expect(errorsOf({ daily_start_time: at(22) })).toHaveProperty(
        'daily_end_time',
        'announcement.errors.daily-both'
      );
      expect(errorsOf({ daily_start_time: at(22), daily_end_time: at(2) })).toEqual({});
    });
  });

  describe('platforms', () => {
    it('needs at least one platform', () => {
      expect(errorsOf({ show_on_web: false, show_on_mobile_app: false })).toHaveProperty(
        'show_on_web',
        'announcement.errors.platform-required'
      );
    });

    it('validates semver and min <= max', () => {
      expect(errorsOf({ mobile_app_min_version: '1.2' })).toHaveProperty(
        'mobile_app_min_version',
        'announcement.errors.semver'
      );
      expect(
        errorsOf({ mobile_app_min_version: '2.0.0', mobile_app_max_version: '1.9.9' })
      ).toHaveProperty('mobile_app_max_version', 'announcement.errors.semver-order');
      expect(
        errorsOf({ mobile_app_min_version: '2.0.0-beta.1', mobile_app_max_version: '2.0.0' })
      ).toEqual({});
      // Bounds are ignored while the app platform is off.
      expect(errorsOf({ show_on_mobile_app: false, mobile_app_min_version: 'x' })).toEqual({});
    });
  });

  it('requires an integer priority', () => {
    expect(errorsOf({ priority: '1.5' })).toHaveProperty('priority');
    expect(errorsOf({ priority: '' })).toHaveProperty('priority');
    expect(errorsOf({ priority: '-3' })).toEqual({});
  });

  describe('routes', () => {
    const routes = (...patterns: string[]) =>
      patterns.map((path_pattern) => ({ ...emptyRoute(), path_pattern }));

    it('needs at least one route when scoped', () => {
      expect(errorsOf({ route_scope_type: 'SPECIFIC', routes: [] })).toHaveProperty(
        'routes',
        'announcement.errors.routes-required'
      );
    });

    it.each([
      ['wallet', 'announcement.errors.route-leading-slash'],
      ['/Wallet', 'announcement.errors.route-chars'],
      ['/wallet?x=1', 'announcement.errors.route-chars'],
      ['/wallet/*/x', 'announcement.errors.route-wildcard'],
      ['/wallet*', 'announcement.errors.route-wildcard'],
      [`/${'a'.repeat(255)}`, 'announcement.errors.route-too-long'],
    ])('rejects %s', (pattern, message) => {
      expect(errorsOf({ route_scope_type: 'SPECIFIC', routes: routes(pattern) })).toHaveProperty(
        'routes.0.path_pattern',
        message
      );
    });

    it('accepts exact, :param and trailing * patterns, once each', () => {
      const ok = routes('/wallet', '/markets/:symbol', '/wallet/*');
      expect(errorsOf({ route_scope_type: 'SPECIFIC', routes: ok })).toEqual({});
      expect(
        errorsOf({ route_scope_type: 'SPECIFIC', routes: routes('/wallet', '/wallet') })
      ).toHaveProperty('routes.1.path_pattern', 'announcement.errors.route-duplicate');
    });

    it('needs anchor and placement together on an alert route', () => {
      const [route] = routes('/wallet');
      expect(
        errorsOf({
          route_scope_type: 'SPECIFIC',
          routes: [{ ...route, anchor_key: 'wallet-card' }],
        })
      ).toHaveProperty('routes.0.placement_type', 'announcement.errors.anchor-both');
      expect(errorsOf({ default_placement_type: 'AFTER' })).toHaveProperty(
        'default_anchor_key',
        'announcement.errors.anchor-both'
      );
    });
  });

  describe('audience', () => {
    it('requires a rule for RULE audiences and checks it against the catalog', () => {
      expect(errorsOf({ audience_type: 'RULE', audience_rule: null })).toHaveProperty(
        'audience_rule',
        'announcement.errors.rule-required'
      );
      expect(
        errorsOf({ audience_type: 'RULE', audience_rule: createGroup('AND', [createLeaf()]) })
      ).toHaveProperty('audience_rule', 'announcement.errors.rule-invalid');
    });
  });
});
