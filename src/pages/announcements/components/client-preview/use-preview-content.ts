import type { AnnouncementFormValues } from '../../schema';
import type { AnnouncementDetailDTO } from '@/domains/announcements/api/types';
import type { ClientAnnouncementContent } from './client-announcement';

import type { ClientScheme } from './client-tokens';

import { useMemo } from 'react';
import { useWatch, useFormContext } from 'react-hook-form';

import { useColorScheme } from '@mui/material/styles';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

/**
 * The admin's resolved light / dark mode, so previews match the screen around
 * them. The theme runs on CSS variables, where `palette.mode` stays static.
 */
export const useAdminScheme = (): ClientScheme =>
  useColorScheme().colorScheme === 'dark' ? 'dark' : 'light';

/** The editor's draft, live, in the renderer's shape. */
export const useLivePreviewContent = (): ClientAnnouncementContent => {
  const { control } = useFormContext<AnnouncementFormValues>();
  const [type, variant, iconKey, title, description, imageUrl, imageAlt, dismissible, actions] =
    useWatch({
      control,
      name: [
        'announcement_type',
        'variant_type',
        'icon_key',
        'title',
        'description_markdown',
        'image_url',
        'image_alt_text',
        'is_dismissible',
        'actions',
      ],
    });

  return useMemo(
    () => ({
      type,
      variant,
      iconKey: iconKey || null,
      title: title.trim(),
      description,
      imageUrl: type === 'MODAL' ? imageUrl : null,
      imageAlt: imageAlt.trim(),
      dismissible,
      actions: actions.map(({ label, style_type }) => ({ label, style_type })),
    }),
    [type, variant, iconKey, title, description, imageUrl, imageAlt, dismissible, actions]
  );
};

/** A stored announcement (list-row preview), in the renderer's shape. */
export const fromDetail = (detail: AnnouncementDetailDTO): ClientAnnouncementContent => ({
  type: detail.announcement_type,
  variant: detail.variant_type,
  iconKey: detail.icon_key || null,
  title: (detail.title ?? '').trim(),
  description: detail.description_markdown ?? '',
  imageUrl: detail.announcement_type === 'MODAL' ? (detail.image_url ?? null) : null,
  // The detail does not carry the image's alt text.
  imageAlt: '',
  dismissible: detail.is_dismissible,
  actions: [...detail.actions]
    .sort((a, b) => a.action_order - b.action_order)
    .map(({ label, style_type }) => ({ label, style_type })),
});

export const usePreviewLabels = () => {
  const { t } = useTranslate('common');
  return useMemo(
    () => ({
      emptyBody: t('announcement.preview.empty'),
      button: t('announcement.preview.button'),
      close: t('announcement.preview.close'),
    }),
    [t]
  );
};
