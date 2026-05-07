import type { FC, ReactNode } from 'react';

import { Box } from '@mui/material';

type TabPanelProps = {
  children: ReactNode;
  value: string;
  activeValue: string;
};

export const TabPanel: FC<TabPanelProps> = ({ children, value, activeValue }) => (
  <Box
    role="tabpanel"
    hidden={value !== activeValue}
    id={`notification-tabpanel-${value}`}
    aria-labelledby={`notification-tab-${value}`}
    sx={{
      display: value === activeValue ? 'block' : 'none',
      pt: 3,
    }}
  >
    {children}
  </Box>
);
