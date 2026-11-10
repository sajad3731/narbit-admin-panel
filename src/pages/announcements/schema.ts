import type { TranslateFn } from '@/types/schema.types';
import type { RuleCatalog } from '@/domains/announcements/utils/rule-catalog';
import type { RuleNodeModel } from '@/domains/announcements/utils/rule-tree';

import * as z from 'zod';

import { getSchemaUtils } from '@/components/hook-form/schema-utils';

import { toEnglishDigits } from '@/utils/number/digits';

import { compareSemver, isSemver } from '@/domains/announcements/utils/semver';
import { minutesOfDay, toTehranIso } from '@/domains/announcements/utils/tehran-time';
import { validateRuleTree } from '@/domains/announcements/utils/rule-tree';
import { validateRoutePattern } from '@/domains/announcements/utils/route-pattern';
import { ANNOUNCEMENT_IMAGE_ALT_MAX_LENGTH } from '@/domains/announcements/utils/image-upload';
import {
  containsTagLike,
  findDisallowedLinks,
  isAllowedMarkdownUrl,
  DESCRIPTION_MAX_LENGTH,
} from '@/domains/announcements/utils/markdown-rules';
import {
  AnnouncementType,
  AnnouncementStatusType,
  AnnouncementAudienceType,
  AnnouncementRouteScopeType,
  AnnouncementActionStyleType,
  AnnouncementDisplayFrequencyType,
} from '@/domains/announcements/api/types';

// ============================= LIST FILTERS ============================= //

export const getFiltersSchema = (t: TranslateFn) => {
  const utils = getSchemaUtils(t);

  return z
    .object({
      announcementTypes: z.array(utils.enum(AnnouncementType)),
      statusTypes: z.array(utils.enum(AnnouncementStatusType)),
      createdFrom: z.any().nullable(),
      createdTo: z.any().nullable(),
    })
    .superRefine(utils.dateRangeRefine('createdFrom', 'createdTo'));
};

export type FiltersFormValues = z.input<ReturnType<typeof getFiltersSchema>>;

export const filtersDefaultValues: FiltersFormValues = {
  announcementTypes: [],
  statusTypes: [],
  createdFrom: null,
  createdTo: null,
};

// ============================= EDITOR ============================= //

/** Hard limits from the spec (§4.3, §12). */
export const MAX_ACTIONS: Record<AnnouncementType, number> = { ALERT: 1, MODAL: 2 };
export const TITLE_MAX_LENGTH = 200;
export const ACTION_LABEL_MAX_LENGTH = 50;
export const APP_VERSION_MAX_LENGTH = 50;
const INT32 = 2 ** 31 - 1;

export interface ActionFormValue {
  label: string;
  style_type: string;
  command_type: string;
  /** Keys are the selected command's `params_schema` keys from the catalog. */
  command_params: Record<string, string>;
}

export interface RouteFormValue {
  path_pattern: string;
  anchor_key: string;
  placement_type: string;
  /**
   * UI only, never sent: a concrete page for patterns with `:param` / `*`, so
   * the position picker has something to open.
   */
  sample_path: string;
}

export interface AnnouncementFormValues {
  announcement_type: AnnouncementType;
  variant_type: string;
  icon_key: string;
  title: string;
  description_markdown: string;
  image_file_uuid: string | null;
  /** UI only: the uploaded image's URL, for the thumbnail and the previews. */
  image_url: string | null;
  /** UI only: sent with the upload, not with the announcement. */
  image_alt_text: string;
  is_dismissible: boolean;
  actions: ActionFormValue[];
  starts_at: unknown;
  expires_at: unknown;
  daily_start_time: unknown;
  daily_end_time: unknown;
  show_on_web: boolean;
  show_on_mobile_app: boolean;
  mobile_app_min_version: string;
  mobile_app_max_version: string;
  display_frequency_type: AnnouncementDisplayFrequencyType;
  priority: string | number;
  route_scope_type: AnnouncementRouteScopeType;
  routes: RouteFormValue[];
  default_anchor_key: string;
  default_placement_type: string;
  default_sample_path: string;
  audience_type: AnnouncementAudienceType;
  audience_rule: RuleNodeModel | null;
}

export const emptyRoute = (): RouteFormValue => ({
  path_pattern: '',
  anchor_key: '',
  placement_type: '',
  sample_path: '',
});

export const emptyAction = (): ActionFormValue => ({
  label: '',
  style_type: AnnouncementActionStyleType.PRIMARY,
  command_type: '',
  command_params: {},
});

export const announcementDefaultValues: AnnouncementFormValues = {
  announcement_type: AnnouncementType.ALERT,
  variant_type: '',
  icon_key: '',
  title: '',
  description_markdown: '',
  image_file_uuid: null,
  image_url: null,
  image_alt_text: '',
  is_dismissible: true,
  actions: [],
  starts_at: null,
  expires_at: null,
  daily_start_time: null,
  daily_end_time: null,
  show_on_web: true,
  show_on_mobile_app: true,
  mobile_app_min_version: '',
  mobile_app_max_version: '',
  display_frequency_type: AnnouncementDisplayFrequencyType.ONCE,
  priority: 0,
  route_scope_type: AnnouncementRouteScopeType.ALL,
  routes: [],
  default_anchor_key: '',
  default_placement_type: '',
  default_sample_path: '/',
  audience_type: AnnouncementAudienceType.ALL,
  audience_rule: null,
};

// ----------------------------------------------------------------------

/** Command params are checked by name: the catalog names `path` and `url`. */
export const commandParamIssue = (name: string, raw: string): string | null => {
  const value = raw.trim();
  if (!value) return 'announcement.errors.param-required';
  if (name === 'path') {
    return value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
      ? null
      : 'announcement.errors.path-must-be-relative';
  }
  if (name === 'url') {
    return isAllowedMarkdownUrl(value) && !value.startsWith('/')
      ? null
      : 'announcement.errors.url-must-be-https';
  }
  return null;
};

export interface AnnouncementSchemaContext {
  /** Without it the rule tree is only checked for presence. */
  ruleCatalog?: RuleCatalog;
}

/**
 * Mirrors the backend's §6 cases so they land on the field that is wrong
 * instead of arriving as an unattributed 422 toast.
 */
export const getAnnouncementSchema = (t: TranslateFn, ctx: AnnouncementSchemaContext = {}) => {
  const utils = getSchemaUtils(t);

  return z
    .object({
      announcement_type: utils.enum(AnnouncementType),
      variant_type: z.string().min(1, { error: t('field-required') }),
      icon_key: z.string(),
      title: z.string().max(TITLE_MAX_LENGTH, {
        error: t('announcement.errors.max-length', { max: TITLE_MAX_LENGTH }),
      }),
      description_markdown: z.string(),
      image_file_uuid: z.string().nullable(),
      image_url: z.string().nullable(),
      image_alt_text: z.string().max(ANNOUNCEMENT_IMAGE_ALT_MAX_LENGTH, {
        error: t('announcement.errors.max-length', { max: ANNOUNCEMENT_IMAGE_ALT_MAX_LENGTH }),
      }),
      is_dismissible: z.boolean(),
      actions: z.array(
        z.object({
          label: z
            .string()
            .trim()
            .min(1, { error: t('field-required') })
            .max(ACTION_LABEL_MAX_LENGTH, {
              error: t('announcement.errors.max-length', { max: ACTION_LABEL_MAX_LENGTH }),
            }),
          style_type: utils.enum(AnnouncementActionStyleType),
          command_type: z.string().min(1, { error: t('field-required') }),
          command_params: z.record(z.string(), z.string()),
        })
      ),
      starts_at: z.any().nullable(),
      expires_at: z.any().nullable(),
      daily_start_time: z.any().nullable(),
      daily_end_time: z.any().nullable(),
      show_on_web: z.boolean(),
      show_on_mobile_app: z.boolean(),
      mobile_app_min_version: z.string(),
      mobile_app_max_version: z.string(),
      display_frequency_type: utils.enum(AnnouncementDisplayFrequencyType),
      priority: utils.requiredNumberInput({
        int: true,
        min: -INT32,
        max: INT32,
        error: t('announcement.errors.priority-int'),
      }),
      route_scope_type: utils.enum(AnnouncementRouteScopeType),
      routes: z.array(
        z.object({
          path_pattern: z.string(),
          anchor_key: z.string(),
          placement_type: z.string(),
          sample_path: z.string(),
        })
      ),
      default_anchor_key: z.string(),
      default_placement_type: z.string(),
      default_sample_path: z.string(),
      audience_type: utils.enum(AnnouncementAudienceType),
      audience_rule: z.custom<RuleNodeModel | null>(() => true),
    })
    .superRefine((values, issue) => {
      const add = (path: (string | number)[], key: string, params?: Record<string, unknown>) =>
        issue.addIssue({ code: 'custom', path, message: t(key, params) });

      const isAlert = values.announcement_type === AnnouncementType.ALERT;

      // ---- Content (V-20, V-21, V-22, V-04)
      const description = values.description_markdown;
      if (!description.trim()) add(['description_markdown'], 'field-required');
      else if (description.length > DESCRIPTION_MAX_LENGTH) {
        add(['description_markdown'], 'announcement.errors.max-length', {
          max: DESCRIPTION_MAX_LENGTH,
        });
      } else if (containsTagLike(description)) {
        add(['description_markdown'], 'announcement.errors.markdown-html');
      } else {
        const bad = findDisallowedLinks(description);
        if (bad.length) {
          add(['description_markdown'], 'announcement.errors.markdown-link', { url: bad[0] });
        }
      }
      if (isAlert && values.image_file_uuid) {
        add(['image_file_uuid'], 'announcement.errors.image-modal-only');
      }

      // ---- Actions (V-01, V-02, V-34)
      const maxActions = MAX_ACTIONS[values.announcement_type];
      if (values.actions.length > maxActions) {
        add(['actions'], 'announcement.errors.too-many-actions', { max: maxActions });
      }
      values.actions.forEach((action, index) => {
        Object.entries(action.command_params).forEach(([name, value]) => {
          const key = commandParamIssue(name, value ?? '');
          if (key) add(['actions', index, 'command_params', name], key);
        });
      });

      // ---- Schedule (V-25, V-26)
      const startsAt = toTehranIso(values.starts_at);
      const expiresAt = toTehranIso(values.expires_at);
      if (startsAt && expiresAt && Date.parse(startsAt) >= Date.parse(expiresAt)) {
        add(['expires_at'], 'date-end-before-start');
      }
      const dailyStart = minutesOfDay(values.daily_start_time);
      const dailyEnd = minutesOfDay(values.daily_end_time);
      if ((dailyStart === null) !== (dailyEnd === null)) {
        add(
          [dailyStart === null ? 'daily_start_time' : 'daily_end_time'],
          'announcement.errors.daily-both'
        );
      }

      // ---- Platforms (V-27, V-28, V-11)
      if (!values.show_on_web && !values.show_on_mobile_app) {
        add(['show_on_web'], 'announcement.errors.platform-required');
      }
      if (values.show_on_mobile_app) {
        const min = toEnglishDigits(values.mobile_app_min_version.trim());
        const max = toEnglishDigits(values.mobile_app_max_version.trim());
        if (min && (!isSemver(min) || min.length > APP_VERSION_MAX_LENGTH)) {
          add(['mobile_app_min_version'], 'announcement.errors.semver');
        }
        if (max && (!isSemver(max) || max.length > APP_VERSION_MAX_LENGTH)) {
          add(['mobile_app_max_version'], 'announcement.errors.semver');
        }
        if (min && max && (compareSemver(min, max) ?? 0) > 0) {
          add(['mobile_app_max_version'], 'announcement.errors.semver-order');
        }
      }

      // ---- Routes (V-05, V-06, V-30, V-31, V-32, V-03)
      if (values.route_scope_type === AnnouncementRouteScopeType.SPECIFIC) {
        if (!values.routes.length) add(['routes'], 'announcement.errors.routes-required');

        const seen = new Set<string>();
        values.routes.forEach((route, index) => {
          const pattern = route.path_pattern.trim();
          const error = validateRoutePattern(pattern);
          if (error) {
            add(['routes', index, 'path_pattern'], `announcement.errors.route-${error}`);
          } else if (seen.has(pattern)) {
            add(['routes', index, 'path_pattern'], 'announcement.errors.route-duplicate');
          }
          seen.add(pattern);

          if (isAlert && !route.anchor_key !== !route.placement_type) {
            add(
              ['routes', index, route.anchor_key ? 'placement_type' : 'anchor_key'],
              'announcement.errors.anchor-both'
            );
          }
        });
      }
      if (isAlert && !values.default_anchor_key !== !values.default_placement_type) {
        add(
          [values.default_anchor_key ? 'default_placement_type' : 'default_anchor_key'],
          'announcement.errors.anchor-both'
        );
      }

      // ---- Audience (V-29, V-35)
      if (values.audience_type === AnnouncementAudienceType.RULE) {
        if (!values.audience_rule) add(['audience_rule'], 'announcement.errors.rule-required');
        else if (ctx.ruleCatalog && validateRuleTree(values.audience_rule, ctx.ruleCatalog).size) {
          add(['audience_rule'], 'announcement.errors.rule-invalid');
        }
      }
    });
};
