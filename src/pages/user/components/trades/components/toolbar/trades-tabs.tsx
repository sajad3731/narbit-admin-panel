import type { TradeSideType } from '@/api/generated/api';
import type { FC } from 'react';

import { ToggleButton, ToggleButtonGroup } from '@mui/material';

import { TRADE_SIDE } from '@/constants/selects';
import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

/** The «معاملات OTC» tab — every trade of the user, whichever side it is. */
const BOTH_SIDES = 'ALL';

const TABS = [...TRADE_SIDE, { value: BOTH_SIDES, label: 'otc-trades' }];

interface TradesTabsProps {
  value: TradeSideType | null;
  onChange: (side: TradeSideType | null) => void;
}

// ----------------------------------------------------------------------

export const TradesTabs: FC<TradesTabsProps> = ({ value, onChange }) => {
  const { t } = useTranslate('common');

  return (
    <ToggleButtonGroup
      exclusive
      value={value ?? BOTH_SIDES}
      onChange={(_, next) => {
        // MUI emits `null` when the active button is clicked again — keep the tab.
        if (!next) return;
        onChange(next === BOTH_SIDES ? null : (next as TradeSideType));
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
      {TABS.map(({ value: tabValue, label }) => (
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
