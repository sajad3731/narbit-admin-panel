import type { FC, ReactNode } from 'react';
import type { GuideStepKey } from './announcement-guide-dialog';
import type { ClientAnnouncementContent } from '../client-preview/client-announcement';

import { Fragment } from 'react';
import { Users, Upload, Filter, ArrowLeft, Crosshair, ArrowRight } from 'lucide-react';

import { Box, Chip, Stack, useTheme, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { TChip } from '@/components/translated-chip';

import { FitToWidth } from '../client-preview/fit-to-width';
import { AnnouncementStatusChipMapper } from '../../constants';
import { CLIENT_TOKENS } from '../client-preview/client-tokens';
import { useAdminScheme, usePreviewLabels } from '../client-preview/use-preview-content';
import { ClientAlert, ClientDialog } from '../client-preview/client-announcement';
import { varAlpha } from 'minimal-shared/utils';

// ----------------------------------------------------------------------

const Stage: FC<{ children: ReactNode }> = ({ children }) => (
  <Box
    aria-hidden
    sx={{
      flexShrink: 0,
      width: { md: 440 },
      height: { xs: 240, md: 'auto' },
      p: { xs: 2, md: 4 },
      display: 'flex',
      flexDirection: { xs: 'row', md: 'column' },
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
      overflow: 'hidden',
      bgcolor: 'background.neutral',
      borderBottom: { xs: 1, md: 0 },
      borderInlineStart: { md: 1 },
      borderColor: 'divider',
    }}
  >
    {children}
  </Box>
);

const Caption: FC<{ children: ReactNode }> = ({ children }) => (
  <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
    {children}
  </Typography>
);

/** A real-styled sample announcement, so the guide shows what users will see. */
const useSamples = () => {
  const { t } = useTranslate('common');
  const alert: ClientAnnouncementContent = {
    type: 'ALERT',
    variant: 'INFO',
    iconKey: 'INFO',
    title: t('announcement.guide.sample.alert-title'),
    description: t('announcement.guide.sample.alert-body'),
    imageUrl: null,
    imageAlt: '',
    dismissible: true,
    actions: [{ label: t('announcement.guide.sample.alert-button'), style_type: 'PRIMARY' }],
  };
  const modal: ClientAnnouncementContent = {
    type: 'MODAL',
    variant: 'PROMO',
    iconKey: 'GIFT',
    title: t('announcement.guide.sample.modal-title'),
    description: t('announcement.guide.sample.modal-body'),
    imageUrl: null,
    imageAlt: '',
    dismissible: true,
    actions: [
      { label: t('announcement.guide.sample.modal-button'), style_type: 'PRIMARY' },
      { label: t('announcement.guide.sample.later'), style_type: 'SECONDARY' },
    ],
  };
  return { alert, modal };
};

export const GuideIllustration: FC<{ step: GuideStepKey }> = ({ step }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const labels = usePreviewLabels();
  const samples = useSamples();
  const scheme = useAdminScheme();
  const tk = CLIENT_TOKENS[scheme];
  const Arrow = theme.direction === 'rtl' ? ArrowLeft : ArrowRight;

  switch (step) {
    case 'overview':
      return (
        <Stage>
          <Stack spacing={1} sx={{ width: { xs: '50%', md: 1 }, alignItems: 'center' }}>
            <Box sx={{ width: 1, p: 1.5, borderRadius: 1.5, bgcolor: tk.pageDesktop }}>
              <FitToWidth width={360}>
                <ClientAlert content={samples.alert} scheme={scheme} labels={labels} />
              </FitToWidth>
            </Box>
            <Caption>{t('announcement.type.ALERT')}</Caption>
          </Stack>
          <Stack spacing={1} sx={{ width: { xs: '40%', md: 300 }, alignItems: 'center' }}>
            <Box sx={{ width: 1, p: 1.5, borderRadius: 1.5, bgcolor: tk.overlay }}>
              <FitToWidth width={400} maxHeight={260}>
                <ClientDialog content={samples.modal} scheme={scheme} labels={labels} />
              </FitToWidth>
            </Box>
            <Caption>{t('announcement.type.MODAL')}</Caption>
          </Stack>
        </Stage>
      );

    case 'content':
      return (
        <Stage>
          <Box sx={{ width: { xs: '70%', md: 1 } }}>
            <FitToWidth width={420} maxHeight={440}>
              <ClientDialog content={samples.modal} scheme={scheme} labels={labels} />
            </FitToWidth>
          </Box>
        </Stage>
      );

    case 'placement':
      return (
        <Stage>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1}
            sx={{ alignItems: 'flex-start', display: { xs: 'none', sm: 'flex' }, flexWrap: 'wrap' }}
          >
            {['/wallet', '/markets/:symbol', '/wallet/*'].map((p) => (
              <Chip
                key={p}
                label={p}
                dir="ltr"
                variant="outlined"
                sx={{ fontFamily: 'monospace' }}
              />
            ))}
          </Stack>
          <Box
            sx={{
              width: { xs: '90%', sm: 360, md: 1 },
              p: 1.5,
              borderRadius: 1.5,
              bgcolor: tk.pageDesktop,
              border: `1px solid ${tk.border}`,
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr)',
              gap: 1,
            }}
          >
            <Box sx={{ height: 14, width: 80, borderRadius: 0.75, bgcolor: tk.skeleton }} />
            <Box
              sx={{
                position: 'relative',
                p: 0.75,
                borderRadius: 1.5,
                border: '2px dashed',
                borderColor: 'primary.main',
              }}
            >
              <FitToWidth width={420}>
                <ClientAlert content={samples.alert} scheme={scheme} labels={labels} />
              </FitToWidth>
              <Box
                sx={{
                  position: 'absolute',
                  top: -12,
                  insetInlineEnd: -12,
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                }}
              >
                <Crosshair size={16} />
              </Box>
            </Box>
            <Box sx={{ height: 32, borderRadius: 1.5, bgcolor: tk.skeleton }} />
          </Box>
        </Stage>
      );

    case 'audience':
      return (
        <Stage>
          {[
            { icon: Users, key: 'ALL' },
            { icon: Upload, key: 'SPECIFIC_USERS' },
            { icon: Filter, key: 'RULE' },
          ].map(({ icon: Icon, key }) => (
            <Stack
              key={key}
              direction={{ xs: 'column', md: 'row' }}
              spacing={1.5}
              sx={{
                width: { xs: 96, md: 1 },
                py: { xs: 2.5, md: 2 },
                px: { xs: 1, md: 2.5 },
                alignItems: 'center',
                textAlign: { xs: 'center', md: 'start' },
                borderRadius: 2,
                bgcolor: 'background.paper',
                boxShadow: (th) => th.customShadows?.card,
              }}
            >
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.16),
                  color: 'primary.main',
                }}
              >
                <Icon size={22} />
              </Box>
              <Typography variant="subtitle2">{t(`announcement.audience-type.${key}`)}</Typography>
            </Stack>
          ))}
        </Stage>
      );

    case 'publish':
    default:
      return (
        <Stage>
          <Stack
            direction="row"
            spacing={{ xs: 1, md: 2 }}
            sx={{ alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', rowGap: 2 }}
          >
            {(['DRAFT', 'ACTIVE', 'INACTIVE'] as const).map((status, i) => (
              <Fragment key={status}>
                {i > 0 && (
                  <Stack sx={{ alignItems: 'center', color: 'text.disabled' }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {t(`announcement.actions.${i === 1 ? 'publish' : 'deactivate'}`)}
                    </Typography>
                    <Arrow size={20} />
                  </Stack>
                )}
                <TChip {...AnnouncementStatusChipMapper[status]} variant="soft" />
              </Fragment>
            ))}
          </Stack>
          <Stack spacing={0.5} sx={{ alignItems: 'center', display: { xs: 'none', md: 'flex' } }}>
            <Caption>{t('announcement.guide.publish.auto')}</Caption>
            <TChip {...AnnouncementStatusChipMapper.EXPIRED} variant="soft" />
          </Stack>
        </Stage>
      );
  }
};
