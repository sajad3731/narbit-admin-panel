import type { CheckboxProps } from '@mui/material/Checkbox';
import type { ChipProps } from '@mui/material/Chip';
import type { FormControlProps } from '@mui/material/FormControl';
import type { FormHelperTextProps } from '@mui/material/FormHelperText';
import type { InputLabelProps } from '@mui/material/InputLabel';
import type { SelectProps } from '@mui/material/Select';
import type { TextFieldProps } from '@mui/material/TextField';

import { merge } from 'es-toolkit';
import { Controller, useFormContext } from 'react-hook-form';

import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';

import { useAnchoredMenu } from '@/hooks/use-anchored-menu';

import { ClearAdornment, clearableInputSx } from './clearable-field';
import { HelperText } from './help-text';

// ----------------------------------------------------------------------

type RHFSelectProps = TextFieldProps & {
  name: string;
  children: React.ReactNode;
  /** Show a hover/focus-revealed X button that clears this single field. */
  clearable?: boolean;
  /** Hide the default MUI Select dropdown chevron icon. */
  hideIcon?: boolean;
};

export function RHFSelect({
  name,
  children,
  helperText,
  slotProps = {},
  sx,
  clearable = false,
  hideIcon = false,
  ...other
}: RHFSelectProps) {
  const { control } = useFormContext();
  const anchoredMenu = useAnchoredMenu();

  const labelId = `${name}-select`;

  const baseSlotProps: TextFieldProps['slotProps'] = {
    select: {
      sx: {
        textTransform: 'capitalize',
        // Reclaim the space MUI reserves for the chevron when it's hidden.
        ...(hideIcon && { '& .MuiSelect-select': { pr: '14px !important' } }),
      },
      ...(hideIcon && { IconComponent: () => null }),
      onOpen: anchoredMenu.onOpen,
      onClose: anchoredMenu.onClose,
      MenuProps: {
        // Re-anchors the dropdown to the input when an ancestor scrolls.
        action: anchoredMenu.action,
        slotProps: {
          paper: {
            sx: { maxHeight: 240 },
          },
        },
      },
    },
    htmlInput: { id: labelId },
    inputLabel: { htmlFor: labelId },
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          className="ss02"
          {...field}
          value={field.value ?? ''}
          select
          fullWidth
          error={!!error}
          helperText={error?.message ?? helperText}
          sx={[...(clearable ? [clearableInputSx] : []), ...(Array.isArray(sx) ? sx : [sx])]}
          slotProps={merge(baseSlotProps, {
            inputLabel: { shrink: !!field.value },
            input: {
              endAdornment:
                !other.disabled && field.value && clearable ? (
                  // mr offsets the X from the select's dropdown arrow.
                  <ClearAdornment onClear={() => field.onChange('')} sx={{ mr: 2 }} />
                ) : null,
            },
            ...slotProps,
          })}
          {...other}
        >
          {children}
        </TextField>
      )}
    />
  );
}

// ----------------------------------------------------------------------

type RHFMultiSelectProps = FormControlProps & {
  name: string;
  label?: string;
  chip?: boolean;
  checkbox?: boolean;
  placeholder?: string;
  helperText?: React.ReactNode;
  /** Show a hover/focus-revealed X button that clears this single field. */
  clearable?: boolean;
  options: { label: string; value: string }[];
  slotProps?: {
    chip?: ChipProps;
    select?: SelectProps;
    checkbox?: CheckboxProps;
    inputLabel?: InputLabelProps;
    helperText?: FormHelperTextProps;
  };
};

export function RHFMultiSelect({
  name,
  chip,
  label,
  options,
  checkbox,
  placeholder,
  slotProps,
  helperText,
  sx,
  clearable = false,
  ...other
}: RHFMultiSelectProps) {
  const { control } = useFormContext();
  const anchoredMenu = useAnchoredMenu();

  const labelId = `${name}-multi-select`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const value: string[] = Array.isArray(field.value) ? field.value : [];

        const showClear = clearable && !other.disabled && value.length > 0;

        const renderLabel = () => (
          <InputLabel htmlFor={labelId} {...slotProps?.inputLabel}>
            {label}
          </InputLabel>
        );

        const renderOptions = () =>
          options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {checkbox && (
                <Checkbox
                  size="small"
                  disableRipple
                  checked={value.includes(option.value)}
                  {...slotProps?.checkbox}
                />
              )}

              {option.label}
            </MenuItem>
          ));

        return (
          <FormControl
            fullWidth
            error={!!error}
            sx={[...(clearable ? [clearableInputSx] : []), ...(Array.isArray(sx) ? sx : [sx])]}
            {...other}
          >
            {label && renderLabel()}
            <Select
              fullWidth
              {...field}
              value={value}
              multiple
              displayEmpty={!!placeholder}
              label={label}
              endAdornment={
                showClear ? (
                  // mr offsets the X from the select's dropdown arrow.
                  <ClearAdornment onClear={() => field.onChange([])} sx={{ mr: 2 }} />
                ) : undefined
              }
              renderValue={(selected) => {
                const selectedItems = options.filter((item) =>
                  (selected as string[]).includes(item.value)
                );

                if (!selectedItems.length && placeholder) {
                  return <Box sx={{ color: 'text.disabled' }}>{placeholder}</Box>;
                }

                if (chip) {
                  return (
                    <Box sx={{ gap: 0.5, display: 'flex', flexWrap: 'wrap' }}>
                      {selectedItems.map((item) => (
                        <Chip
                          key={item.value}
                          size="small"
                          variant="soft"
                          label={item.label}
                          {...slotProps?.chip}
                        />
                      ))}
                    </Box>
                  );
                }

                return selectedItems.map((item) => item.label).join(', ');
              }}
              {...slotProps?.select}
              onOpen={(event) => {
                anchoredMenu.onOpen();
                slotProps?.select?.onOpen?.(event);
              }}
              onClose={(event) => {
                anchoredMenu.onClose();
                slotProps?.select?.onClose?.(event);
              }}
              MenuProps={{
                ...slotProps?.select?.MenuProps,
                // Re-anchors the dropdown to the input when an ancestor scrolls.
                action: anchoredMenu.action,
              }}
              inputProps={{
                id: labelId,
                ...slotProps?.select?.inputProps,
              }}
            >
              {renderOptions()}
            </Select>
            <HelperText
              {...slotProps?.helperText}
              errorMessage={error?.message}
              helperText={helperText}
            />
          </FormControl>
        );
      }}
    />
  );
}
