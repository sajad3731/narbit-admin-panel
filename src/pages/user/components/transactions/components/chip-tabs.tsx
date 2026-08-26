import type { ReactNode } from 'react';

import { Chip, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

interface ChipTabsProps<TValue extends string> {
  options: readonly { value: TValue; label: string }[];
  value: TValue;
  onChange: (value: TValue) => void;
}

// ----------------------------------------------------------------------

/**
 * The third level of the tab tree, which only the rewards segment has: outlined
 * chips rather than a segmented control, so it reads as a filter of the segment
 * above it instead of a sibling of it.
 */
export const ChipTabs = <TValue extends string>({
  options,
  value,
  onChange,
}: ChipTabsProps<TValue>): ReactNode => {
  const { t } = useTranslate('common');

  return (
    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', justifyContent: 'right' }}>
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <Chip
            key={option.value}
            clickable
            component="div"
            variant="outlined"
            color={selected ? 'primary' : 'default'}
            label={t(option.label)}
            onClick={() => onChange(option.value)}
            sx={{ borderRadius: 1, fontWeight: 'fontWeightMedium' }}
          />
        );
      })}
    </Stack>
  );
};
