import type { FC } from 'react';
import type { RHFEnumSwitchWrapperProps } from './types';

import { useFormState, useFormContext } from 'react-hook-form';

import { Stack } from '@mui/material';

import { RHFEnumSwitch } from '../hook-form/rhf-enum-switch';

export const RHFEnumSwitchWrapper: FC<RHFEnumSwitchWrapperProps> = ({
  name,
  activeEnum,
  inactiveEnum,
  activeLabel,
  inactiveLabel,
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
}) => {
  const { watch } = useFormContext();
  const { isSubmitting } = useFormState();

  const value = watch(name);
  const currentValue = (
    value === undefined || value === null || value === '' ? inactiveEnum : value
  ) as typeof activeEnum | typeof inactiveEnum;

  const isActive = currentValue === activeEnum;

  return (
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
};
