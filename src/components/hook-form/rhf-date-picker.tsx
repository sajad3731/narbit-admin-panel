import type { TimePickerProps } from '@mui/x-date-pickers/TimePicker';
import type { DatePickerProps } from '@mui/x-date-pickers/DatePicker';
import type { DateTimePickerProps } from '@mui/x-date-pickers/DateTimePicker';
import type { PickersTextFieldProps } from '@mui/x-date-pickers/PickersTextField';

import { Controller, useFormContext } from 'react-hook-form';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

// ----------------------------------------------------------------------

type RHFDatePickerProps = DatePickerProps & {
  name: string;
  slotProps?: DatePickerProps['slotProps'] & {
    textField?: Partial<PickersTextFieldProps>;
  };
};

export function RHFDatePicker({ name, slotProps, format, ...other }: RHFDatePickerProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <DatePicker
          {...field}
          value={field.value ?? null}
          onChange={(newValue) => {
            field.onChange(newValue);
          }}
          format={format ?? 'yyyy/MM/dd'} // فرمت پیش‌فرض شمسی
          slotProps={{
            ...slotProps,
            textField: {
              ...slotProps?.textField,
              className: `ss02 ${slotProps?.textField?.className ?? ''}`.trim(),
              error: !!error,
              helperText: error?.message ?? slotProps?.textField?.helperText,
            },
            popper: {
              ...slotProps?.popper,
              className: `ss02 ${(slotProps?.popper as any)?.className ?? ''}`.trim(),
            },
            mobilePaper: {
              ...(slotProps?.mobilePaper as any),
              className: `ss02 ${(slotProps?.mobilePaper as any)?.className ?? ''}`.trim(),
            },
          }}
          {...other}
        />
      )}
    />
  );
}

// ----------------------------------------------------------------------

type RHFTimePickerProps = TimePickerProps & {
  name: string;
  slotProps?: TimePickerProps['slotProps'] & {
    textField?: Partial<PickersTextFieldProps>;
  };
};

export function RHFTimePicker({ name, slotProps, ...other }: RHFTimePickerProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TimePicker
          {...field}
          value={field.value ?? null}
          onChange={(newValue) => {
            field.onChange(newValue);
          }}
          slotProps={{
            ...slotProps,
            textField: {
              ...slotProps?.textField,
              className: `ss02 ${slotProps?.textField?.className ?? ''}`.trim(),
              error: !!error,
              helperText: error?.message ?? slotProps?.textField?.helperText,
            },
            popper: {
              ...slotProps?.popper,
              className: `ss02 ${(slotProps?.popper as any)?.className ?? ''}`.trim(),
            },
            mobilePaper: {
              ...(slotProps?.mobilePaper as any),
              className: `ss02 ${(slotProps?.mobilePaper as any)?.className ?? ''}`.trim(),
            },
          }}
          {...other}
        />
      )}
    />
  );
}

// ----------------------------------------------------------------------

type RHFDateTimePickerProps = DateTimePickerProps & {
  name: string;
  slotProps?: DateTimePickerProps['slotProps'] & {
    textField?: Partial<PickersTextFieldProps>;
  };
};

export function RHFDateTimePicker({ name, slotProps, ...other }: RHFDateTimePickerProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <DateTimePicker
          {...field}
          value={field.value ?? null}
          onChange={(newValue) => {
            field.onChange(newValue);
          }}
          slotProps={{
            ...slotProps,
            textField: {
              ...slotProps?.textField,
              className: `ss02 ${slotProps?.textField?.className ?? ''}`.trim(),
              error: !!error,
              helperText: error?.message ?? slotProps?.textField?.helperText,
            },
            popper: {
              ...slotProps?.popper,
              className: `ss02 ${(slotProps?.popper as any)?.className ?? ''}`.trim(),
            },
            mobilePaper: {
              ...(slotProps?.mobilePaper as any),
              className: `ss02 ${(slotProps?.mobilePaper as any)?.className ?? ''}`.trim(),
            },
          }}
          {...other}
        />
      )}
    />
  );
}
