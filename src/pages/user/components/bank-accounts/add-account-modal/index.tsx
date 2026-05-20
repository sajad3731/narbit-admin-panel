import type { FormValues } from './schema';
import type { MappedAddBankAccountInput } from 'src/domains/bank-account/mappers/add-bank-account.mapper';

import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { varAlpha } from 'minimal-shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useState, useEffect, useCallback } from 'react';

import {
  Box,
  Stack,
  Dialog,
  Button,
  IconButton,
  Typography,
  DialogTitle,
  ToggleButton,
  DialogContent,
  DialogActions,
  type TabsProps,
  InputAdornment,
  type DialogProps,
  ToggleButtonGroup,
} from '@mui/material';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';
import { formatCardNumber, normalizeCardNumber, normalizeShebaNumber } from 'src/utils/bank-format';

import { useTranslate } from 'src/locales';
// import BankLogo from 'src/assets/banks-logo/Eghtesad Novin.svg';
import { useCreateBankAccount } from 'src/domains/bank-account/hooks/useAddBankAccount';

import { Form, Field } from 'src/components/hook-form';

import { defaultValues, getValidationSchema } from './schema';

// -------------------------------------------------------------------------------- //

type InputType = 'CARD' | 'SHEBA';

interface RenderTabsProps {
  inputType: InputType;
  handleChangeTab: TabsProps['onChange'];
}

const RenderTabs: FC<RenderTabsProps> = ({ inputType, handleChangeTab }) => {
  const { t } = useTranslate('common');
  return (
    <ToggleButtonGroup
      value={inputType}
      exclusive
      onChange={handleChangeTab}
      fullWidth
      sx={{
        backgroundColor: ({ palette }) => varAlpha(palette.background.neutralChannel, 0.25),
        borderRadius: 2,
        p: 0.5,
        '& .MuiToggleButton-root': {
          border: 'none',
          borderRadius: 1.5,
          px: 4,
          py: 1,
          '&.Mui-selected': {
            backgroundColor: ({ palette }) => varAlpha(palette.background.neutralChannel, 0.16),
            boxShadow: 1,
            '&:hover': {
              backgroundColor: ({ palette }) => varAlpha(palette.background.neutralChannel, 0.16),
            },
          },
          '&:hover': {
            backgroundColor: 'transparent',
          },
        },
      }}
    >
      <ToggleButton value="CARD">{t('card-number')}</ToggleButton>
      <ToggleButton value="SHEBA">{t('sheba-number')}</ToggleButton>
    </ToggleButtonGroup>
  );
};

// -------------------------------------------------------------------------------- //

interface AddBankAccountModalProps extends DialogProps {
  userId: string;
}

export const AddBankAccountModal: FC<AddBankAccountModalProps> = ({ userId, ...props }) => {
  // ==================== STATES & HOOKS ==================== //
  const [inputType, setInputType] = useState<InputType>('CARD');

  const { t } = useTranslate('common');

  // ==================== TAB ==================== //
  const handleChangeTab = useCallback(
    (_event: React.SyntheticEvent, newValue: typeof inputType) => {
      setInputType((prevState) => newValue ?? prevState);
    },
    []
  );

  // ==================== API CALL ==================== //
  const { mutateAsync: createBankAccount } = useCreateBankAccount(() => {
    modalCloseHandler({} as any);
  });

  // ==================== FORM ==================== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getValidationSchema(t)),
    defaultValues,
  });
  const { watch, setValue, handleSubmit, reset } = methods;

  useEffect(() => {
    if (watch('userId')) return;
    setValue('userId', userId);
  }, [setValue, userId, watch]);

  const formCardNumber = watch('cardNumber');
  const formSheba = watch('sheba');

  const onSubmit = async (values: FormValues) => {
    try {
      const enhancedValues = cleanEmptyParams({
        ...values,
        cardNumber: normalizeCardNumber(values.cardNumber),
        sheba: normalizeShebaNumber(values.sheba),
      }) as MappedAddBankAccountInput;

      await createBankAccount(enhancedValues);
    } catch (error) {
      console.error(error);
    }
  };

  // ==================== HANDLE CLOSE MODAL ==================== //
  const modalCloseHandler = (e: any) => {
    if (!props.onClose) return;
    props.onClose(e, 'escapeKeyDown');
    reset();
  };

  // ==================== RENDER SECTION ==================== //
  return (
    <Dialog {...props}>
      <DialogTitle>
        {t('add-new-account')}
        <IconButton
          aria-label="close"
          onClick={modalCloseHandler}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <RenderTabs inputType={inputType} handleChangeTab={handleChangeTab} />
          <Box sx={{ mt: 2 }}>
            <Field.Text
              sx={{
                display: inputType === 'CARD' ? 'inline-block' : 'none',
              }}
              name="cardNumber"
              label={t('card-number')}
              value={formatCardNumber(formCardNumber) || ''}
              onChange={(e) => {
                const normalized = normalizeCardNumber(e.target.value);
                setValue('cardNumber', normalized);
              }}
              onBlur={() => {}}
              slotProps={{
                input: {
                  sx: { textAlign: 'center', direction: 'ltr' },
                  endAdornment: (
                    <InputAdornment position="start">
                      <Box
                        // component="img"
                        // src={BankLogo}
                        // alt="bank"
                        sx={{ width: 20, height: 20 }}
                      />
                    </InputAdornment>
                  ),
                },
                htmlInput: {
                  style: { textAlign: 'center', letterSpacing: '2px', direction: 'ltr' },
                },
              }}
            />
            <Field.Text
              sx={{
                direction: 'ltr',
                display: inputType === 'SHEBA' ? 'inline-block' : 'none',
              }}
              name="sheba"
              label={t('sheba-number')}
              value={formSheba}
              onChange={(e) => {
                const normalized = normalizeShebaNumber(e.target.value);
                setValue('sheba', normalized);
              }}
              slotProps={{
                input: {
                  sx: { direction: 'ltr' },
                  endAdornment: (
                    <InputAdornment position="start">
                      <Typography fontWeight={500} color="text.secondary">
                        IR
                      </Typography>
                    </InputAdornment>
                  ),
                },
                htmlInput: {
                  style: {
                    direction: 'ltr',
                    paddingLeft: '20px',
                  },
                },
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems="center" spacing={1.5}>
            <Button type="button" variant="outlined" onClick={modalCloseHandler}>
              {t('cancel')}
            </Button>
            <Button type="submit" variant="contained">
              {t('register-and-review')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
