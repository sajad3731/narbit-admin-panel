import type { FC } from 'react';
import type { ClientAnnouncementContent } from './client-announcement';

import { useState } from 'react';
import { Maximize2, Monitor, Smartphone } from 'lucide-react';

import {
  Box,
  Paper,
  Stack,
  Button,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { FitToWidth } from './fit-to-width';
import { CLIENT_TOKENS } from './client-tokens';
import { useAdminScheme, usePreviewLabels } from './use-preview-content';
import { ClientAlert, ClientDialog, ClientDrawer } from './client-announcement';

// ----------------------------------------------------------------------

/** CSS width each piece is laid out at before it is scaled into the rail. */
const NATURAL_WIDTH = { alert: { desktop: 420, mobile: 358 }, dialog: 480, drawer: 390 } as const;

type Props = {
  content: ClientAnnouncementContent;
  onExpand: (device: 'desktop' | 'mobile') => void;
};

/** Always-visible preview in the panel's styling, with a jump to the full-screen one. */
export const LivePreviewCard: FC<Props> = ({ content, onExpand }) => {
  const { t } = useTranslate('common');
  const labels = usePreviewLabels();
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const scheme = useAdminScheme();
  const tk = CLIENT_TOKENS[scheme];
  const shared = { content, scheme, labels };

  const isModal = content.type === 'MODAL';
  const width = !isModal
    ? NATURAL_WIDTH.alert[device]
    : device === 'desktop'
      ? NATURAL_WIDTH.dialog
      : NATURAL_WIDTH.drawer;

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <Stack
        direction="row"
        spacing={1}
        sx={{ px: 2, py: 1.5, alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}
      >
        <Typography variant="subtitle2" sx={{ flex: 1 }}>
          {t('announcement.preview.title')}
        </Typography>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={device}
          onChange={(_, next: 'desktop' | 'mobile' | null) => next && setDevice(next)}
          aria-label={t('announcement.picker.device')}
        >
          <ToggleButton
            value="desktop"
            aria-label={t('announcement.picker.desktop')}
            sx={{ p: 0.75 }}
          >
            <Monitor size={16} />
          </ToggleButton>
          <ToggleButton
            value="mobile"
            aria-label={t('announcement.picker.mobile')}
            sx={{ p: 0.75 }}
          >
            <Smartphone size={16} />
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Box
        aria-live="polite"
        sx={{
          p: 2,
          minHeight: 160,
          display: 'flex',
          alignItems: 'center',
          bgcolor: isModal ? tk.overlay : device === 'desktop' ? tk.pageDesktop : tk.background,
          // Drawer sits on the bottom edge, like it does on the phone.
          ...(isModal && device === 'mobile' && { alignItems: 'flex-end', pb: 0, px: 2 }),
        }}
      >
        <FitToWidth width={width}>
          {!isModal && <ClientAlert {...shared} />}
          {isModal && device === 'desktop' && (
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <ClientDialog {...shared} />
            </Box>
          )}
          {isModal && device === 'mobile' && <ClientDrawer {...shared} />}
        </FitToWidth>
      </Box>

      <Stack direction="row" spacing={1} sx={{ p: 1.5, alignItems: 'center' }}>
        <Typography variant="caption" sx={{ color: 'text.secondary', flex: 1 }}>
          {t(
            `announcement.preview.hint-${isModal ? (device === 'desktop' ? 'dialog' : 'drawer') : 'alert'}`
          )}
        </Typography>
        <Button
          size="small"
          variant="soft"
          startIcon={<Maximize2 size={14} />}
          onClick={() => onExpand(device)}
          sx={{ flexShrink: 0 }}
        >
          {t('announcement.preview.expand')}
        </Button>
      </Stack>
    </Paper>
  );
};
