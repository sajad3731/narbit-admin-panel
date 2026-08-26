import type { ReactNode } from 'react';

import { ToggleButton, ToggleButtonGroup } from '@mui/material';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

interface SegmentedTabsProps<TValue extends string> {
  options: readonly { value: TValue; label: string }[];
  value: TValue;
  onChange: (value: TValue) => void;
}

// ----------------------------------------------------------------------

/**
 * The instrument picker: one segmented control on a neutral track, the way the
 * trades toolbar picks a side. Generic over its values so the deposit and the
 * withdrawal sides can each hand it their own list.
 */
export const SegmentedTabs = <TValue extends string>({
  options,
  value,
  onChange,
}: SegmentedTabsProps<TValue>): ReactNode => {
  const { t } = useTranslate('common');

  return (
    <ToggleButtonGroup
      exclusive
      value={value}
      onChange={(_, next) => {
        // MUI emits `null` when the active button is clicked again — keep the tab.
        if (next) onChange(next as TValue);
      }}
      sx={{
        flexShrink: 0,
        width: { xs: 1, md: 'auto' },
        p: 0.5,
        gap: 1,
        border: 'none',
        borderRadius: 1,
        bgcolor: 'background.neutral',
      }}
    >
      {options.map((option) => (
        <ToggleButton
          key={option.value}
          value={option.value}
          sx={{
            flex: { xs: 1, md: 'none' },
            minWidth: 120,
            minHeight: 'auto',
            px: 1.5,
            py: 0.75,
            typography: 'body2',
            fontWeight: 'fontWeightMedium',
            color: 'text.secondary',
            border: 'none',
            borderRadius: 0.75,
            '&.Mui-selected': {
              color: 'text.primary',
              bgcolor: 'background.paper',
              boxShadow: (theme) => theme.vars.customShadows.z1,
              '&:hover': { bgcolor: 'background.paper' },
            },
          }}
        >
          {t(option.label)}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};
