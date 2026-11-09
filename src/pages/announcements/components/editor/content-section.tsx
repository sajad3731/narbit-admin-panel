import type { FC } from 'react';
import type { AnnouncementFormValues } from '../../schema';
import type { AnnouncementCatalogDTO } from '@/domains/announcements/api/types';

import { CircleCheck, PanelTop, AppWindow } from 'lucide-react';
import { Controller, useWatch, useFormContext } from 'react-hook-form';

import {
  Box,
  Grid,
  Stack,
  MenuItem,
  FormLabel,
  ButtonBase,
  Typography,
  ListItemIcon,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { AnnouncementType } from '@/domains/announcements/api/types';

import { Field } from '@/components/hook-form';

import { catalogLabel } from '../../constants';
import { SectionCard } from './section-card';
import { MarkdownField } from './markdown-field';
import { TITLE_MAX_LENGTH } from '../../schema';
import { AnnouncementIcon } from './announcement-icon';
import { ImageUploadField } from './image-upload-field';
import { clientTone } from '../client-preview/client-tokens';
import { LivePreviewCard } from '../client-preview/live-preview-card';
import { useAdminScheme, useLivePreviewContent } from '../client-preview/use-preview-content';
import { varAlpha } from 'minimal-shared/utils';

// ----------------------------------------------------------------------

const TYPE_ICON = { ALERT: PanelTop, MODAL: AppWindow } as const;

type Props = {
  catalog: AnnouncementCatalogDTO | undefined;
  onExpandPreview: (device: 'desktop' | 'mobile') => void;
};

export const ContentSection: FC<Props> = ({ catalog, onExpandPreview }) => {
  const { t } = useTranslate('common');
  const scheme = useAdminScheme();
  const { control } = useFormContext<AnnouncementFormValues>();
  const type = useWatch({ control, name: 'announcement_type' });
  const content = useLivePreviewContent();

  return (
    <SectionCard
      section="content"
      title={t('announcement.sections.content')}
      subtitle={t('announcement.section-help.content')}
    >
      <Stack spacing={3}>
        <TypeChoice />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Field.Select name="variant_type" label={t('announcement.fields.variant')} required>
              {(catalog?.variant_types ?? []).map((variant) => (
                <MenuItem key={variant} value={variant}>
                  <Box
                    component="span"
                    aria-hidden
                    sx={{
                      width: 12,
                      height: 12,
                      flexShrink: 0,
                      borderRadius: '50%',
                      marginInlineEnd: 1.25,
                      display: 'inline-block',
                      verticalAlign: 'middle',
                      bgcolor: clientTone(scheme, variant).icon,
                    }}
                  />
                  {catalogLabel(t, 'variant', variant)}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Field.Select name="icon_key" label={t('announcement.fields.icon')} clearable>
              <MenuItem value="">{t('announcement.no-icon')}</MenuItem>
              {(catalog?.icon_keys ?? []).map((key) => (
                <MenuItem key={key} value={key}>
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <AnnouncementIcon iconKey={key} size={18} />
                  </ListItemIcon>
                  {catalogLabel(t, 'icon', key)}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>
        </Grid>

        <Field.Text
          name="title"
          label={t('announcement.fields.title-optional')}
          slotProps={{ htmlInput: { maxLength: TITLE_MAX_LENGTH } }}
        />
        <MarkdownField name="description_markdown" label={t('announcement.fields.description')} />
        {type === 'MODAL' && <ImageUploadField />}
        <Field.Switch name="is_dismissible" label={t('announcement.fields.dismissible')} />

        {/* On wide screens the preview lives in the side rail instead. */}
        <Box sx={{ display: { lg: 'none' } }}>
          <LivePreviewCard content={content} onExpand={onExpandPreview} />
        </Box>
      </Stack>
    </SectionCard>
  );
};

// ----------------------------------------------------------------------

/** Alert vs modal as two cards, each saying what it becomes in the user panel. */
const TypeChoice: FC = () => {
  const { t } = useTranslate('common');
  const { control, setValue } = useFormContext<AnnouncementFormValues>();

  return (
    <Controller
      name="announcement_type"
      control={control}
      render={({ field }) => {
        // An alert cannot carry an image (422 ANNOUNCEMENT_ALERT_IMAGE_NOT_ALLOWED),
        // so leaving modal drops it rather than hiding it.
        const select = (value: AnnouncementType) => {
          if (value === AnnouncementType.ALERT) {
            setValue('image_file_uuid', null, { shouldDirty: true });
            setValue('image_url', null);
          }
          field.onChange(value);
        };

        return (
          <Box>
            <FormLabel id="announcement-type-label" sx={{ display: 'block', mb: 1.5 }}>
              {t('announcement.fields.type')}
            </FormLabel>
            <Box
              role="radiogroup"
              aria-labelledby="announcement-type-label"
              // Arrow keys move between the two cards, like a native radio group.
              onKeyDown={(event) => {
                if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key))
                  return;
                event.preventDefault();
                const values = Object.values(AnnouncementType);
                const next = values[(values.indexOf(field.value) + 1) % values.length];
                select(next);
                event.currentTarget.querySelector<HTMLElement>(`[data-value="${next}"]`)?.focus();
              }}
              sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}
            >
              {Object.values(AnnouncementType).map((value) => {
                const selected = field.value === value;
                const Icon = TYPE_ICON[value];
                return (
                  <ButtonBase
                    key={value}
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    data-value={value}
                    onClick={() => select(value)}
                    sx={{
                      p: 2,
                      gap: 1.5,
                      display: 'flex',
                      alignItems: 'flex-start',
                      textAlign: 'start',
                      borderRadius: 1.5,
                      border: 2,
                      borderColor: selected ? 'primary.main' : 'divider',
                      bgcolor: selected
                        ? (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08)
                        : 'transparent',
                      transition: (theme) =>
                        theme.transitions.create(['border-color', 'background-color'], {
                          duration: theme.transitions.duration.shortest,
                        }),
                      '&:hover': { borderColor: selected ? 'primary.main' : 'text.disabled' },
                      '&.Mui-focusVisible': {
                        outline: (theme) => `2px solid ${theme.palette.primary.main}`,
                        outlineOffset: 2,
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        flexShrink: 0,
                        borderRadius: 1,
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: selected ? 'primary.main' : 'background.neutral',
                        color: selected ? 'primary.contrastText' : 'text.secondary',
                      }}
                    >
                      <Icon size={20} aria-hidden />
                    </Box>
                    <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="subtitle1">{t(`announcement.type.${value}`)}</Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {t(`announcement.type-help.${value}`)}
                      </Typography>
                    </Stack>
                    <Box
                      aria-hidden
                      sx={{ color: 'primary.main', opacity: selected ? 1 : 0, display: 'flex' }}
                    >
                      <CircleCheck size={20} />
                    </Box>
                  </ButtonBase>
                );
              })}
            </Box>
          </Box>
        );
      }}
    />
  );
};
