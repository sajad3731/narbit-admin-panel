import type { FC } from 'react';
import type { RHFEnumSwitchWrapperProps } from './types';

import { useFormContext, useFormState } from 'react-hook-form';

import { Chip, Stack, Typography } from '@mui/material';

import { RHFEnumSwitch } from '../hook-form/rhf-enum-switch';

export const RHFEnumSwitchWrapper: FC<RHFEnumSwitchWrapperProps> = ({
  name,
  activeEnum,
  inactiveEnum,
  activeLabel,
  inactiveLabel,
  label,
  readOnly = false,
  hideBorder = false,
  disabled,
  onBeforeChange,
  activeColor = 'success',
  inactiveColor = 'default',
  activeBgColor = 'success.lighter',
  inactiveBgColor = 'action.hover',
  activeTextColor = 'success.main',
  inactiveTextColor = 'action.disabled',
  switchProps,
  controlLabelSlotProps,
  chipProps,
}) => {
  const { watch } = useFormContext();
  const { isSubmitting } = useFormState();

  const value = watch(name);
  const currentValue = (
    value === undefined || value === null || value === '' ? inactiveEnum : value
  ) as typeof activeEnum | typeof inactiveEnum;

  const isActive = currentValue === activeEnum;

  const control = readOnly ? (
    <Chip
      size="small"
      variant="soft"
      color={isActive ? activeColor : inactiveColor}
      label={isActive ? activeLabel : inactiveLabel}
      {...chipProps}
    />
  ) : (
    <Stack
      sx={{
        alignItems: 'center',
        justifyContent: 'center',
        pr: 1,
        bgcolor: isActive ? activeBgColor : inactiveBgColor,
        borderRadius: 1,
      }}
    >
      <RHFEnumSwitch
        name={name}
        activeEnum={activeEnum}
        inactiveEnum={inactiveEnum}
        activeLabel={activeLabel}
        inactiveLabel={inactiveLabel}
        onBeforeChange={onBeforeChange}
        activeColor={activeColor}
        inactiveColor={inactiveColor}
        slotProps={{
          switch: {
            size: 'small',
            disabled: disabled ?? isSubmitting,
            ...switchProps,
          },
          controlLabel: {
            typography: {
              sx: { color: isActive ? activeTextColor : inactiveTextColor },
            },
            ...controlLabelSlotProps,
          },
        }}
      />
    </Stack>
  );

  return (
    <Stack
      direction="row"
      sx={{
        minHeight: 40,
        alignItems: 'center',
        justifyContent: label ? 'space-between' : 'center',
        gap: 1.5,
        px: 1.5,
        borderRadius: 1,
        ...(!hideBorder && { border: 0.5, borderColor: 'divider' }),
      }}
    >
      {control}

      {label ? (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {label}
        </Typography>
      ) : null}
    </Stack>
  );
};
