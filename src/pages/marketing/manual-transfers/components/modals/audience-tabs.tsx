import type { FC } from 'react';

import { Controller, useFormContext } from 'react-hook-form';

import { ToggleButton, ToggleButtonGroup } from '@mui/material';

import { useTranslate } from '@/locales';

import { ManualTransferAudienceType } from '@/api/generated/api';

// ----------------------------------------------------------------------

/**
 * «انتقال به شخص» / «انتقال گروهی» — a segmented control on a neutral track
 * that picks `audience_type`. Each side brings its own fields with it.
 */
export const AudienceTabs: FC<{ name: string }> = ({ name }) => {
  const { t } = useTranslate('common');
  const { control } = useFormContext();

  const options = [
    {
      value: ManualTransferAudienceType.INDIVIDUAL,
      label: t('manual-transfer.transfer-to-person'),
    },
    { value: ManualTransferAudienceType.GROUP, label: t('manual-transfer.transfer-to-group') },
  ];

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <ToggleButtonGroup
          exclusive
          fullWidth
          value={field.value}
          onChange={(_, next) => {
            // MUI emits `null` when the active button is clicked again — keep the tab.
            if (next) field.onChange(next);
          }}
          sx={{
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
                flex: 1,
                minHeight: 'auto',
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
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}
    />
  );
};
