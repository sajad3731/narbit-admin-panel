import type { FC } from 'react';
import type { ClientScheme } from './client-tokens';
import type { ClientAnnouncementContent } from './client-announcement';

import { Box } from '@mui/material';

import { CLIENT_TOKENS, CLIENT_DRAWER_BELOW } from './client-tokens';
import { ClientPageMock, ClientBottomNav } from './client-page-mock';
import { ClientAlert, ClientDialog, ClientDrawer } from './client-announcement';

// ----------------------------------------------------------------------

type Props = {
  content: ClientAnnouncementContent;
  scheme: ClientScheme;
  width: number;
  height: number;
  labels: { emptyBody: string; button: string; close: string };
};

/**
 * One user-panel screen at its real CSS size: the page, and on top of it the
 * announcement — inline for an alert, over the dimmed page for a modal, as a
 * dialog from 640px and a bottom drawer below.
 */
export const ClientScreen: FC<Props> = ({ content, scheme, width, height, labels }) => {
  const tk = CLIENT_TOKENS[scheme];
  const isModal = content.type === 'MODAL';
  const drawer = width < CLIENT_DRAWER_BELOW;
  const shared = { content, scheme, labels };

  return (
    <Box
      dir="rtl"
      lang="fa"
      sx={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        bgcolor: tk.background,
        colorScheme: scheme,
      }}
    >
      <Box sx={{ position: 'absolute', inset: 0, overflowY: isModal ? 'hidden' : 'auto' }}>
        <ClientPageMock
          scheme={scheme}
          width={width}
          alert={isModal ? undefined : <ClientAlert {...shared} />}
        />
      </Box>

      {width < 1024 && <ClientBottomNav scheme={scheme} />}

      {isModal && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 3,
            bgcolor: tk.overlay,
            display: 'flex',
            alignItems: drawer ? 'flex-end' : 'center',
            justifyContent: 'center',
            p: drawer ? 0 : '16px',
          }}
        >
          {drawer ? <ClientDrawer {...shared} /> : <ClientDialog {...shared} />}
        </Box>
      )}
    </Box>
  );
};
