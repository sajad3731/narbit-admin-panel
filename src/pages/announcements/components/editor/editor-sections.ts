import type { LucideIcon } from 'lucide-react';
import type { AnnouncementFormValues } from '../../schema';

import {
  Users,
  MapPin,
  Clock,
  MonitorSmartphone,
  MousePointerClick,
  PencilLine,
} from 'lucide-react';

// ----------------------------------------------------------------------
// The editor's sections in page order: anchor ids for the side navigation and
// which form fields each one owns, so an error can be pointed at its section.

export type EditorSectionKey =
  'content' | 'actions' | 'schedule' | 'delivery' | 'routes' | 'audience';

export const EDITOR_SECTIONS: {
  key: EditorSectionKey;
  icon: LucideIcon;
  fields: (keyof AnnouncementFormValues)[];
}[] = [
  {
    key: 'content',
    icon: PencilLine,
    fields: [
      'announcement_type',
      'variant_type',
      'icon_key',
      'title',
      'description_markdown',
      'image_file_uuid',
      'is_dismissible',
    ],
  },
  { key: 'actions', icon: MousePointerClick, fields: ['actions'] },
  {
    key: 'routes',
    icon: MapPin,
    fields: ['route_scope_type', 'routes', 'default_anchor_key', 'default_placement_type'],
  },
  {
    key: 'schedule',
    icon: Clock,
    fields: ['starts_at', 'expires_at', 'daily_start_time', 'daily_end_time'],
  },
  {
    key: 'delivery',
    icon: MonitorSmartphone,
    fields: [
      'show_on_web',
      'show_on_mobile_app',
      'mobile_app_min_version',
      'mobile_app_max_version',
      'display_frequency_type',
      'priority',
    ],
  },
  { key: 'audience', icon: Users, fields: ['audience_type', 'audience_rule'] },
];

export const sectionAnchorId = (key: EditorSectionKey) => `announcement-section-${key}`;

export const scrollToSection = (key: EditorSectionKey) => {
  const el = document.getElementById(sectionAnchorId(key));
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  // Move focus too, so keyboard users land where they jumped.
  el.focus({ preventScroll: true });
};
