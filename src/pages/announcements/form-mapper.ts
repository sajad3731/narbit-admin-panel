import type { ApiFieldError } from '@/domains/announcements/utils/api-errors';
import type { AnnouncementFormValues, RouteFormValue } from './schema';
import type {
  AnnouncementIconType,
  AnnouncementWriteDTO,
  AnnouncementDetailDTO,
  AnnouncementUpdateDTO,
  AnnouncementCommandType,
  AnnouncementVariantType,
  AnnouncementPlacementType,
  AnnouncementActionStyleType,
} from '@/domains/announcements/api/types';

import { isEqual } from 'es-toolkit';

import { toEnglishDigits } from '@/utils/number/digits';

import { getApiFieldErrors, isVersionConflict } from '@/domains/announcements/utils/api-errors';
import { deserializeRule, serializeRule } from '@/domains/announcements/utils/rule-tree';
import {
  toApiTime,
  fromApiTime,
  toTehranIso,
  fromTehranIso,
} from '@/domains/announcements/utils/tehran-time';
import {
  AnnouncementType,
  AnnouncementAudienceType,
  AnnouncementRouteScopeType,
} from '@/domains/announcements/api/types';

// ----------------------------------------------------------------------
// Form values ⇄ API. The form keeps the endpoint's own field names; what the
// mapper adds is the shape the backend insists on — null for "not set", no
// anchors on a modal, no image on an alert, no app range when the app is off —
// so a field the UI hides can never smuggle a 422 into the request.
// Variant, icon, placement and command values come from the catalog response,
// so the form's strings are the generated enums by construction.

const orNull = (value: string | null | undefined) => {
  const trimmed = (value ?? '').trim();
  return trimmed ? toEnglishDigits(trimmed) : null;
};

export function toWriteDTO(values: AnnouncementFormValues): AnnouncementWriteDTO {
  const isAlert = values.announcement_type === AnnouncementType.ALERT;
  const isRule = values.audience_type === AnnouncementAudienceType.RULE;
  const anchorPair = (key: string, placement: string) =>
    isAlert && key && placement
      ? { anchor_key: key.trim(), placement_type: placement as AnnouncementPlacementType }
      : { anchor_key: null, placement_type: null };
  const defaultAnchor = anchorPair(values.default_anchor_key, values.default_placement_type);

  return {
    announcement_type: values.announcement_type,
    variant_type: values.variant_type as AnnouncementVariantType,
    title: orNull(values.title),
    description_markdown: values.description_markdown,
    icon_key: (values.icon_key || null) as AnnouncementIconType | null,
    image_file_uuid: isAlert ? null : values.image_file_uuid || null,
    is_dismissible: values.is_dismissible,
    priority: Number(toEnglishDigits(String(values.priority ?? 0))) || 0,
    display_frequency_type: values.display_frequency_type,
    starts_at: toTehranIso(values.starts_at),
    expires_at: toTehranIso(values.expires_at),
    daily_start_time: toApiTime(values.daily_start_time),
    daily_end_time: toApiTime(values.daily_end_time),
    route_scope_type: values.route_scope_type,
    routes:
      values.route_scope_type === AnnouncementRouteScopeType.SPECIFIC
        ? values.routes.map((route, index) => ({
            path_pattern: route.path_pattern.trim(),
            ...anchorPair(route.anchor_key, route.placement_type),
            display_order: index,
          }))
        : [],
    default_anchor_key: defaultAnchor.anchor_key,
    default_placement_type: defaultAnchor.placement_type,
    show_on_web: values.show_on_web,
    show_on_mobile_app: values.show_on_mobile_app,
    mobile_app_min_version: values.show_on_mobile_app
      ? orNull(values.mobile_app_min_version)
      : null,
    mobile_app_max_version: values.show_on_mobile_app
      ? orNull(values.mobile_app_max_version)
      : null,
    audience_type: values.audience_type,
    audience_rule: isRule && values.audience_rule ? serializeRule(values.audience_rule) : null,
    // Always on: a RULE audience refreshes itself hourly while the announcement
    // is active; admins refresh it by hand with "Update audience" in between.
    audience_auto_refresh: true,
    actions: values.actions.map((action, index) => ({
      action_order: index + 1,
      label: action.label.trim(),
      style_type: action.style_type as AnnouncementActionStyleType,
      command_type: action.command_type as AnnouncementCommandType,
      command_params: Object.fromEntries(
        Object.entries(action.command_params).map(([k, v]) => [k, (v ?? '').trim()])
      ),
    })),
  };
}

/**
 * Detail → form. `previous` carries the UI-only sample paths and image alt text
 * across a save so the admin does not have to type them again.
 */
export function detailToFormValues(
  detail: AnnouncementDetailDTO,
  previous?: Pick<
    AnnouncementFormValues,
    'routes' | 'default_sample_path' | 'image_file_uuid' | 'image_url' | 'image_alt_text'
  >
): AnnouncementFormValues {
  const sampleFor = (pattern: string) =>
    previous?.routes.find((r) => r.path_pattern.trim() === pattern)?.sample_path ?? '';
  const imageId = detail.image_file_uuid ?? null;
  const sameImage = !!imageId && previous?.image_file_uuid === imageId;

  return {
    announcement_type: detail.announcement_type,
    variant_type: detail.variant_type,
    icon_key: detail.icon_key ?? '',
    title: detail.title ?? '',
    description_markdown: detail.description_markdown ?? '',
    image_file_uuid: imageId,
    image_url: imageId
      ? (detail.image_url ?? (sameImage ? (previous?.image_url ?? null) : null))
      : null,
    image_alt_text: sameImage ? (previous?.image_alt_text ?? '') : '',
    is_dismissible: detail.is_dismissible,
    actions: [...(detail.actions ?? [])]
      .sort((a, b) => a.action_order - b.action_order)
      .map((action) => ({
        label: action.label,
        style_type: action.style_type,
        command_type: action.command_type,
        command_params: Object.fromEntries(
          Object.entries(action.command_params ?? {}).map(([k, v]) => [k, String(v ?? '')])
        ),
      })),
    starts_at: fromTehranIso(detail.starts_at),
    expires_at: fromTehranIso(detail.expires_at),
    daily_start_time: fromApiTime(detail.daily_start_time),
    daily_end_time: fromApiTime(detail.daily_end_time),
    show_on_web: detail.show_on_web,
    show_on_mobile_app: detail.show_on_mobile_app,
    mobile_app_min_version: detail.mobile_app_min_version ?? '',
    mobile_app_max_version: detail.mobile_app_max_version ?? '',
    display_frequency_type: detail.display_frequency_type,
    priority: detail.priority ?? 0,
    route_scope_type: detail.route_scope_type,
    routes: [...(detail.routes ?? [])]
      .sort((a, b) => a.display_order - b.display_order)
      .map<RouteFormValue>((route) => ({
        path_pattern: route.path_pattern,
        anchor_key: route.anchor_key ?? '',
        placement_type: route.placement_type ?? '',
        sample_path: sampleFor(route.path_pattern),
      })),
    default_anchor_key: detail.default_anchor_key ?? '',
    default_placement_type: detail.default_placement_type ?? '',
    default_sample_path: previous?.default_sample_path ?? '/',
    audience_type: detail.audience_type,
    audience_rule: detail.audience_rule ? deserializeRule(detail.audience_rule) : null,
  };
}

/** What the server would store from this detail, in request shape. */
export const savedWriteDTO = (detail: AnnouncementDetailDTO) =>
  toWriteDTO(detailToFormValues(detail));

/** True when the form would change the stored announcement. */
export const hasUnsavedChanges = (values: AnnouncementFormValues, saved?: AnnouncementDetailDTO) =>
  !saved || !isEqual(toWriteDTO(values), savedWriteDTO(saved));

/** True when the form's rule differs from the stored rule. */
export const hasUnsavedRule = (values: AnnouncementFormValues, saved?: AnnouncementDetailDTO) => {
  if (!saved) return true;
  const current = toWriteDTO(values);
  const stored = savedWriteDTO(saved);
  return (
    current.audience_type !== stored.audience_type ||
    !isEqual(current.audience_rule, stored.audience_rule)
  );
};

// ----------------------------------------------------------------------
// Save — kept free of React so the 409 path can be tested on its own.

export type SaveOutcome =
  | { kind: 'saved'; detail: AnnouncementDetailDTO }
  | { kind: 'conflict' }
  | { kind: 'invalid'; fieldErrors: ApiFieldError[] }
  | { kind: 'failed'; error: unknown };

export interface SaveDeps {
  create: (data: AnnouncementWriteDTO) => Promise<AnnouncementDetailDTO>;
  update: (args: { id: string; data: AnnouncementUpdateDTO }) => Promise<AnnouncementDetailDTO>;
}

/**
 * Create, or update with the `version` the form was loaded at. A 409 means
 * someone else saved in between; the caller keeps the form exactly as it is
 * and offers a reload, rather than overwriting their change or ours.
 */
export async function saveAnnouncement(
  values: AnnouncementFormValues,
  target: { id: string; version: number } | null,
  deps: SaveDeps
): Promise<SaveOutcome> {
  const data = toWriteDTO(values);
  try {
    const detail = target
      ? await deps.update({ id: target.id, data: { ...data, version: target.version } })
      : await deps.create(data);
    return { kind: 'saved', detail };
  } catch (error) {
    if (isVersionConflict(error)) return { kind: 'conflict' };
    const fieldErrors = getApiFieldErrors(error);
    if (fieldErrors.length) return { kind: 'invalid', fieldErrors };
    return { kind: 'failed', error };
  }
}
