import type { Dayjs } from 'dayjs';
import type { DatePickerProps } from '@mui/x-date-pickers/DatePicker';
import type { PickersTextFieldProps } from '@mui/x-date-pickers/PickersTextField';
import type { BoxProps } from '@mui/material/Box';
import type { FormHelperTextProps } from '@mui/material/FormHelperText';

import { Controller, useFormContext, useWatch } from 'react-hook-form';

import Box from '@mui/material/Box';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import { fIsAfter } from 'src/utils/date';
import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type DatePickerSlotProps = DatePickerProps['slotProps'] & {
  textField?: Partial<PickersTextFieldProps>;
};

export type RHFDateRangePickerProps = {
  startName: string;
  endName: string;
  startLabel?: string;
  endLabel?: string;
  format?: string;
  disabled?: boolean;
  /** Show a hover/focus-revealed X button that clears each date field. */
  clearable?: boolean;
  startPickerProps?: Omit<DatePickerProps, 'value' | 'onChange'>;
  endPickerProps?: Omit<DatePickerProps, 'value' | 'onChange'>;
  // ✅ only ONE slotProps declaration
  slotProps?: {
    wrapper?: BoxProps;
    helperText?: FormHelperTextProps;
    startPicker?: DatePickerSlotProps;
    endPicker?: DatePickerSlotProps;
  };
};

export function RHFDateRangePicker({
  startName,
  endName,
  startLabel,
  endLabel,
  format = 'yyyy/MM/dd',
  disabled,
  clearable = false,
  startPickerProps,
  endPickerProps,
  slotProps,
}: RHFDateRangePickerProps) {
  const { t } = useTranslate('validation');
  const { control } = useFormContext();

  const startValue = useWatch({ control, name: startName }) as Dayjs | null;
  const endValue = useWatch({ control, name: endName }) as Dayjs | null;

  const rangeError = fIsAfter(startValue, endValue);

  return (
    <Box
      {...slotProps?.wrapper}
      sx={{
        display: 'flex',
        gap: 2,
      }}
    >
      <Controller
        name={startName}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <DatePicker
            {...field}
            label={startLabel}
            value={(field.value as Dayjs) ?? null}
            onChange={(newValue) => field.onChange(newValue)}
            format={format}
            disabled={disabled}
            maxDate={endValue ?? undefined}
            slotProps={{
              ...slotProps?.startPicker,
              // MUI X natively reveals the clear button on hover/focus (and keeps
              // it visible on touch) when `field.clearable` is enabled.
              ...(clearable && {
                field: { clearable: true, onClear: () => field.onChange(null) },
              }),
              textField: {
                fullWidth: true,
                ...slotProps?.startPicker?.textField,
                className: `ss02 ${slotProps?.startPicker?.textField?.className ?? ''}`.trim(),
                error: !!error,
                helperText: error?.message ?? slotProps?.startPicker?.textField?.helperText,
              },
              popper: {
                ...(slotProps?.startPicker?.popper as any),
                className:
                  `ss02 ${(slotProps?.startPicker?.popper as any)?.className ?? ''}`.trim(),
              },
              mobilePaper: {
                ...(slotProps?.startPicker?.mobilePaper as any),
                className:
                  `ss02 ${(slotProps?.startPicker?.mobilePaper as any)?.className ?? ''}`.trim(),
              },
            }}
            {...startPickerProps}
          />
        )}
      />
      <Controller
        name={endName}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <DatePicker
            {...field}
            label={endLabel}
            value={(field.value as Dayjs) ?? null}
            onChange={(newValue) => field.onChange(newValue)}
            format={format}
            disabled={disabled}
            minDate={startValue ?? undefined}
            slotProps={{
              ...slotProps?.endPicker,
              ...(clearable && {
                field: { clearable: true, onClear: () => field.onChange(null) },
              }),
              textField: {
                fullWidth: true,
                ...slotProps?.endPicker?.textField,
                className: `ss02 ${slotProps?.endPicker?.textField?.className ?? ''}`.trim(),
                error: !!error || rangeError,
                helperText: rangeError
                  ? t('date-end-before-start')
                  : (error?.message ?? slotProps?.endPicker?.textField?.helperText),
              },
              popper: {
                ...(slotProps?.endPicker?.popper as any),
                className: `ss02 ${(slotProps?.endPicker?.popper as any)?.className ?? ''}`.trim(),
              },
              mobilePaper: {
                ...(slotProps?.endPicker?.mobilePaper as any),
                className:
                  `ss02 ${(slotProps?.endPicker?.mobilePaper as any)?.className ?? ''}`.trim(),
              },
            }}
            {...endPickerProps}
          />
        )}
      />
    </Box>
  );
}
