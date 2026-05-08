import type { FC, ReactNode } from 'react';

import { LoadingIcon } from 'yet-another-react-lightbox';

import { Box, Stack } from '@mui/material';

type TabPanelProps = {
  children: ReactNode;
  value: string;
  activeValue: string;
  loading?: boolean;
};

export const TabPanel: FC<TabPanelProps> = ({ children, value, activeValue, loading }) => (
  <Box
    role="tabpanel"
    hidden={value !== activeValue}
    id={`notification-tabpanel-${value}`}
    aria-labelledby={`notification-tab-${value}`}
    sx={{
      display: value === activeValue ? 'block' : 'none',
      pt: 3,
      position: 'relative',
    }}
  >
    {loading && (
      <Stack
        sx={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          inset: 0,
          backdropFilter: 'blur(2px)',
          zIndex: 10,
        }}
        alignItems="center"
        justifyContent="center"
      >
        <LoadingIcon />
      </Stack>
    )}
    {children}
  </Box>
);
