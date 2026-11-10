import type { FC } from 'react';
import type { EditorSectionKey } from './editor-sections';
import type { AnnouncementFormValues } from '../../schema';

import { useState, useEffect } from 'react';
import { CircleAlert } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import { Box, List, Paper, Stack, Typography, ListItemButton } from '@mui/material';

import { useTranslate } from '@/locales';

import { catalogLabel } from '../../constants';
import { EDITOR_SECTIONS, scrollToSection, sectionAnchorId } from './editor-sections';

// ----------------------------------------------------------------------

/** Each section's current choices in a few words, so the whole setup reads at a glance. */
const useSectionSummaries = (): Record<EditorSectionKey, string> => {
  const { t } = useTranslate('common');
  const { control } = useFormContext<AnnouncementFormValues>();
  const v = useWatch({ control }) as AnnouncementFormValues;

  const platforms = [
    v.show_on_web && t('announcement.platform.WEB'),
    v.show_on_mobile_app && t('announcement.platform.MOBILE_APP'),
  ].filter(Boolean);

  const hasSchedule = !!(v.starts_at || v.expires_at);
  const hasWindow = !!(v.daily_start_time && v.daily_end_time);

  return {
    content: [
      t(`announcement.type.${v.announcement_type}`),
      catalogLabel(t, 'variant', v.variant_type),
    ].join(' · '),
    actions: v.actions?.length
      ? t('announcement.summary.buttons', { count: v.actions.length })
      : t('announcement.summary.no-buttons'),
    schedule: [
      hasSchedule ? t('announcement.summary.dated') : t('announcement.schedule.always'),
      hasWindow && t('announcement.summary.daily-window'),
    ]
      .filter(Boolean)
      .join(' · '),
    delivery: [
      platforms.length ? platforms.join(' / ') : '—',
      t(`announcement.frequency.${v.display_frequency_type}`),
    ].join(' · '),
    routes:
      v.route_scope_type === 'ALL'
        ? t('announcement.route-scope.ALL')
        : t('announcement.summary.paths', { count: v.routes?.length ?? 0 }),
    audience: t(`announcement.audience-type.${v.audience_type}`),
  };
};

/** Highlights the section currently in view. */
const useActiveSection = () => {
  const [active, setActive] = useState<EditorSectionKey>('content');

  useEffect(() => {
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(entry.target.id, entry.intersectionRatio));
        const top = EDITOR_SECTIONS.find((s) => (visible.get(sectionAnchorId(s.key)) ?? 0) > 0);
        if (top) setActive(top.key);
      },
      // A band across the upper part of the viewport, below the header.
      { rootMargin: '-96px 0px -55% 0px', threshold: [0, 0.01] }
    );
    EDITOR_SECTIONS.forEach((s) => {
      const el = document.getElementById(sectionAnchorId(s.key));
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return active;
};

export const EditorSectionNav: FC = () => {
  const { t } = useTranslate('common');
  const { formState } = useFormContext<AnnouncementFormValues>();
  const summaries = useSectionSummaries();
  const active = useActiveSection();

  return (
    <Paper variant="outlined" component="nav" aria-label={t('announcement.nav.label')}>
      <Typography
        variant="overline"
        sx={{ display: 'block', px: 2, pt: 1.5, color: 'text.secondary' }}
      >
        {t('announcement.nav.label')}
      </Typography>
      <List dense sx={{ p: 1 }}>
        {EDITOR_SECTIONS.map(({ key, icon: Icon, fields }, i) => {
          const errors = fields.filter((f) => formState.errors[f]).length;
          const isActive = active === key;
          return (
            <ListItemButton
              key={key}
              selected={isActive}
              aria-current={isActive ? 'location' : undefined}
              onClick={() => scrollToSection(key)}
              sx={{ borderRadius: 1, gap: 1.5, py: 1, alignItems: 'flex-start' }}
            >
              <Box
                sx={{
                  mt: 0.25,
                  display: 'flex',
                  color: errors ? 'error.main' : isActive ? 'primary.main' : 'text.secondary',
                }}
              >
                {errors ? <CircleAlert size={18} aria-hidden /> : <Icon size={18} aria-hidden />}
              </Box>
              <Stack sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="subtitle2" component="span">
                  <Box
                    component="span"
                    className="ss02"
                    sx={{ color: 'text.disabled', marginInlineEnd: 0.75 }}
                  >
                    {i + 1}.
                  </Box>
                  {t(`announcement.sections.${key}`)}
                </Typography>
                <Typography
                  variant="caption"
                  noWrap
                  sx={{ color: errors ? 'error.main' : 'text.secondary' }}
                >
                  {errors ? t('announcement.nav.has-errors') : summaries[key]}
                </Typography>
              </Stack>
            </ListItemButton>
          );
        })}
      </List>
    </Paper>
  );
};
