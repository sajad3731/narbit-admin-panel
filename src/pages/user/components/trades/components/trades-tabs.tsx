import type { GuardedTab } from '@/hooks/use-guarded-tabs';
import type { FC } from 'react';

import { ToggleButton, ToggleButtonGroup } from '@mui/material';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

interface TradesTabsProps {
  tabs: readonly GuardedTab[];
  value: string;
  onChange: (value: string) => void;
}

// ----------------------------------------------------------------------

export const TradesTabs: FC<TradesTabsProps> = ({ tabs, value, onChange }) => {
  const { t } = useTranslate('common');

  return (
    <ToggleButtonGroup
      exclusive
      value={value}
      onChange={(_, next: string | null) => {
        // MUI emits `null` when the active button is clicked again — keep the tab.
        if (next) onChange(next);
      }}
      sx={{
        flexShrink: 0,
        width: { xs: 1, md: 400 },
        p: 0.5,
        gap: 2,
        border: 'none',
        borderRadius: 1,
        bgcolor: 'background.neutral',
      }}
    >
      {tabs.map(({ value: tabValue, label }) => (
        <ToggleButton
          key={tabValue}
          value={tabValue}
          sx={{
            flex: 1,
            minWidth: 56,
            minHeight: 'auto',
            px: 1.5,
            py: 0.75,
            typography: 'body2',
            fontWeight: 'fontWeightMedium',
            color: 'text.secondary',
            borderRadius: 0.75,
            '&.Mui-selected': {
              color: 'text.primary',
              bgcolor: 'background.paper',
              boxShadow: (theme) => theme.vars.customShadows.z1,
              '&:hover': { bgcolor: 'background.paper' },
            },
          }}
        >
          {t(label)}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};
