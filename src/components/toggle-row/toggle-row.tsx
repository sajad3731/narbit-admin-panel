import type { FC } from 'react';

import { Controller, useFormContext } from 'react-hook-form';

import { Stack, Switch, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

interface ToggleRowProps {
  name: string;
  label: string;
  /** What the field holds when on — `true` unless the field is an enum. */
  activeValue?: unknown;
  /** What the field holds when off — `false` unless the field is an enum. */
  inactiveValue?: unknown;
}

// ----------------------------------------------------------------------

/**
 * A yes-or-no field laid out as the design has it: an outlined row as tall as a
 * text field, the question on one side and a «فعال» chip holding the switch on
 * the other. The whole row is a label, so clicking anywhere on it toggles.
 */
export const ToggleRow: FC<ToggleRowProps> = ({
  name,
  label,
  activeValue = true,
  inactiveValue = false,
}) => {
  const { t } = useTranslate('common');
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const isActive = field.value === activeValue;

        return (
          <Stack
            component="label"
            direction="row"
            sx={{
              minHeight: 56,
              px: 1.75,
              gap: 2,
              alignItems: 'center',
              justifyContent: 'space-between',
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              cursor: 'pointer',
            }}
          >
            <Typography sx={{ color: 'text.secondary' }}>{label}</Typography>

            <Stack
              direction="row"
              sx={{
                height: 24,
                alignItems: 'center',
                borderRadius: 1,
                bgcolor: isActive ? 'success.lighter' : 'action.hover',
              }}
            >
              <Switch
                size="small"
                color={isActive ? 'success' : 'default'}
                checked={isActive}
                onBlur={field.onBlur}
                onChange={(_, checked) => field.onChange(checked ? activeValue : inactiveValue)}
                slotProps={{ input: { ref: field.ref, id: `${name}-switch` } }}
              />
              <Typography
                variant="caption"
                sx={{
                  px: 0.75,
                  fontWeight: 'fontWeightMedium',
                  color: isActive ? 'success.main' : 'text.disabled',
                }}
              >
                {isActive ? t('active') : t('not-active')}
              </Typography>
            </Stack>
          </Stack>
        );
      }}
    />
  );
};
