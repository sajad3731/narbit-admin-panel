import type { AnnouncementFormValues } from './schema';

import { toWriteDTO } from './form-mapper';

// ----------------------------------------------------------------------
// The draft in the user delivery response item shape
// (`announcement-user-endpoint-spec.md`, spec §8), so the user panel's preview
// mode renders it with the very code path real users hit.

export interface PreviewItemOptions {
  announcementId: string | null;
  contentVersion: number | null;
  imageUrl: string | null;
  imageAlt: string;
}

export function toPreviewItem(values: AnnouncementFormValues, options: PreviewItemOptions) {
  const dto = toWriteDTO(values);

  return {
    announcement_uuid: options.announcementId ?? 'preview',
    announcement_type: dto.announcement_type,
    variant_type: dto.variant_type,
    title: dto.title,
    description_markdown: dto.description_markdown,
    icon_key: dto.icon_key,
    image_url: dto.announcement_type === 'MODAL' ? options.imageUrl : null,
    image_alt_text:
      dto.announcement_type === 'MODAL' && options.imageUrl
        ? options.imageAlt.trim() || null
        : null,
    is_dismissible: dto.is_dismissible,
    priority: dto.priority,
    // Preview always shows the draft, whatever the user's stored frequency key says.
    display_frequency_type: 'EVERY_TIME',
    content_version: options.contentVersion ?? 0,
    route_scope_type: dto.route_scope_type,
    routes: (dto.routes ?? []).map(({ path_pattern, anchor_key, placement_type }) => ({
      path_pattern,
      anchor_key,
      placement_type,
    })),
    default_anchor_key: dto.default_anchor_key,
    default_placement_type: dto.default_placement_type,
    actions: (dto.actions ?? []).map(
      ({ action_order, label, style_type, command_type, command_params }) => ({
        action_order,
        label,
        style_type,
        command_type,
        command_params,
      })
    ),
    // The schedule is the server's filter, not the preview's.
    daily_start_time: null,
    daily_end_time: null,
    expires_at: null,
  };
}

export type AnnouncementPreviewItem = ReturnType<typeof toPreviewItem>;
