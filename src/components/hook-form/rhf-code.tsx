import type { BoxProps } from '@mui/material/Box';
import type { FormHelperTextProps } from '@mui/material/FormHelperText';
import type { MuiOtpInputProps } from 'mui-one-time-password-input';

import { MuiOtpInput } from 'mui-one-time-password-input';
import { Controller, useFormContext } from 'react-hook-form';

import Box from '@mui/material/Box';
import { inputBaseClasses } from '@mui/material/InputBase';

import { toEnglishDigits } from '@/utils/number/digits';

import { HelperText } from './help-text';

// ----------------------------------------------------------------------

export interface RHFCodesProps extends Omit<MuiOtpInputProps, 'sx'> {
  name: string;
  length?: number;
  maxSize?: number;
  placeholder?: string;
  helperText?: React.ReactNode;
  slotProps?: {
    wrapper?: BoxProps;
    helperText?: FormHelperTextProps;
    textField?: MuiOtpInputProps['TextFieldsProps'];
  };
}

export function RHFCode({
  name,
  slotProps,
  helperText,
  length = 6,
  maxSize = 56,
  placeholder = '-',
  ...other
}: RHFCodesProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Box
          {...slotProps?.wrapper}
          onPasteCapture={(event: React.ClipboardEvent<HTMLDivElement>) => {
            const pasted = toEnglishDigits(event.clipboardData.getData('text'))
              .replace(/\D/g, '')
              .slice(0, length);

            if (!pasted) return;

            // always fill from the first box, whichever input received the paste:
            // stop the event before MuiOtpInput's own handler, which would paste
            // from the focused slot onwards and overwrite this with a short value.
            event.preventDefault();
            event.stopPropagation();
            field.onChange(pasted);
          }}
          sx={[
            {
              [`& .${inputBaseClasses.input}`]: {
                p: 0,
                height: 'auto',
                aspectRatio: '1/1',
                maxWidth: maxSize,
              },
              direction: 'rtl',
            },
            ...(Array.isArray(slotProps?.wrapper?.sx)
              ? slotProps.wrapper.sx
              : [slotProps?.wrapper?.sx]),
          ]}
        >
          <MuiOtpInput
            {...field}
            autoFocus
            sx={{ gap: 1.5 }}
            length={length}
            value={toEnglishDigits(field.value ?? '')}
            onChange={(value) => field.onChange(toEnglishDigits(value).replace(/\D/g, ''))}
            validateChar={(char) => /^[0-9]$/.test(toEnglishDigits(char))}
            TextFieldsProps={{
              slotProps: { htmlInput: { inputMode: 'numeric' } },
              placeholder,
              error: !!error,
              ...slotProps?.textField,
            }}
            {...other}
          />

          <HelperText
            {...slotProps?.helperText}
            errorMessage={error?.message}
            helperText={helperText}
            sx={{
              justifyContent: 'center',
            }}
          />
        </Box>
      )}
    />
  );
}
