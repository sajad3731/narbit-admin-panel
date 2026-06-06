import type { FC } from 'react';
import type {
  BoxProps,
  SwitchProps,
  FormHelperTextProps,
  FormControlLabelProps,
} from '@mui/material';

import { Controller, useFormContext } from 'react-hook-form';

import { Box, Switch, FormControlLabel } from '@mui/material';

import { HelperText } from './help-text';

export type RHFEnumSwitchProps = Omit<FormControlLabelProps, 'control' | 'label'> & {
  name: string;
  /** مقدار enum در حالت فعال */
  activeEnum: string;
  /** مقدار enum در حالت غیرفعال */
  inactiveEnum: string;
  /** label وقتی فعال است */
  activeLabel?: React.ReactNode;
  /** label وقتی غیرفعال است */
  inactiveLabel?: React.ReactNode;
  /** رنگ سوییچ در حالت فعال */
  activeColor?: SwitchProps['color'];
  /** رنگ سوییچ در حالت غیرفعال */
  inactiveColor?: SwitchProps['color'];
  /**
   * قبل از اعمال تغییر مقدار صدا زده می‌شود. اگر `false` برگرداند تغییر اعمال نمی‌شود
   * (برای بلاک کردن toggle). در غیر این صورت تغییر طبق روال انجام می‌شود.
   */
  onBeforeChange?: (nextValue: string) => boolean | void;
  helperText?: React.ReactNode;
  slotProps?: {
    wrapper?: BoxProps;
    switch?: SwitchProps;
    controlLabel?: FormControlLabelProps['slotProps'];
    helperText?: FormHelperTextProps;
  };
};

export const RHFEnumSwitch: FC<RHFEnumSwitchProps> = ({
  name,
  activeEnum,
  inactiveEnum,
  activeLabel,
  inactiveLabel,
  activeColor = 'success',
  inactiveColor = 'default',
  onBeforeChange,
  helperText,
  slotProps,
  sx,
  ...other
}) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const currentValue =
          field.value === undefined || field.value === null || field.value === ''
            ? inactiveEnum
            : field.value;

        const isActive = currentValue === activeEnum;

        return (
          <Box {...slotProps?.wrapper}>
            <FormControlLabel
              label={isActive ? activeLabel : inactiveLabel}
              slotProps={slotProps?.controlLabel}
              control={
                <Switch
                  name={field.name}
                  onBlur={field.onBlur}
                  inputRef={field.ref}
                  checked={isActive}
                  onChange={(_, checked) => {
                    const nextValue = checked ? activeEnum : inactiveEnum;
                    if (onBeforeChange?.(nextValue) === false) return;
                    field.onChange(nextValue);
                  }}
                  color={isActive ? activeColor : inactiveColor}
                  {...slotProps?.switch}
                  slotProps={{
                    ...slotProps?.switch?.slotProps,
                    input: {
                      id: `${name}-switch`,
                      ...(!activeLabel &&
                        !inactiveLabel && {
                          'aria-label': `${name} switch`,
                        }),
                      ...slotProps?.switch?.slotProps?.input,
                    },
                  }}
                />
              }
              sx={[{ mx: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
              {...other}
            />

            <HelperText
              {...slotProps?.helperText}
              errorMessage={error?.message}
              helperText={helperText}
            />
          </Box>
        );
      }}
    />
  );
};
