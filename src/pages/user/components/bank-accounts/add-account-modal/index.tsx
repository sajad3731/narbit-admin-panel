import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useState, useCallback } from 'react';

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

import { detectBank } from 'src/utils/bank-detector';

import { useTranslate } from 'src/locales';
import BankLogo from 'src/assets/banks-logo/Eghtesad Novin.svg';

import { Form, Field } from 'src/components/hook-form';

import { defaultValues, type FormValues, validationSchema } from './schema';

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
        backgroundColor: 'grey.100',
        borderRadius: 2,
        p: 0.5,
        '& .MuiToggleButton-root': {
          border: 'none',
          borderRadius: 1.5,
          px: 4,
          py: 1,
          '&.Mui-selected': {
            backgroundColor: 'white',
            boxShadow: 1,
            '&:hover': {
              backgroundColor: 'white',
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

interface AddBankAccountModalProps extends DialogProps {}

export const AddBankAccountModal: FC<AddBankAccountModalProps> = ({ ...props }) => {
  const [inputType, setInputType] = useState<InputType>('CARD');

  const { t } = useTranslate();

  const handleChangeTab = useCallback((event: React.SyntheticEvent, newValue: typeof inputType) => {
    setInputType(newValue);
  }, []);

  const methods = useForm<FormValues>({
    resolver: zodResolver(validationSchema),
    defaultValues,
  });
  const { watch, setValue, handleSubmit, reset } = methods;

  const modalCloseHandler = (e: any) => {
    if (!props.onClose) return;
    props.onClose(e, 'escapeKeyDown');
    reset();
  };

  // Format: 1234-5678-9012-3456
  const formatCardNumber = (value?: string) => {
    if (!value) return '';
    const cleaned = value.replace(/\D/g, '');
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join('-') : cleaned;
  };

  // Format: IR12-3456-7890-1234-5678-9012-34
  const formatSheba = (value?: string) => {
    if (!value) return '';
    let cleaned = value.toUpperCase().replace(/[^0-9]/g, '');
    if (cleaned.includes('IR')) {
      cleaned = cleaned.replace(/IR/g, '');
    }
    const ir = cleaned.slice(0, 2);
    const numbers = cleaned.slice(2);
    const chunks = numbers.match(/.{1,4}/g);
    return ir + (chunks ? '-' + chunks.join('-') : '');
  };

  const formCardNumber = watch('cardNumber');
  const shebaValue = formatSheba(watch('sheba'));
  const cardValue = formatCardNumber(formCardNumber);
  const bank = detectBank(formCardNumber || '');

  const onSubmit = (data: FormValues) => {
    console.log(data);
  };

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
      <DialogContent>
        <RenderTabs inputType={inputType} handleChangeTab={handleChangeTab} />
        <Box sx={{ mt: 2 }}>
          <Form methods={methods} onSubmit={handleSubmit(onSubmit)}>
            <Field.Text
              sx={{
                display: inputType === 'CARD' ? 'inline-block' : 'none',
              }}
              name="card"
              label={t('card-number')}
              value={cardValue || ''}
              onChange={(e) => {
                const cleaned = e.target.value.replace(/\D/g, '').slice(0, 16);
                setValue('cardNumber', cleaned);
              }}
              slotProps={{
                input: {
                  sx: { textAlign: 'center' },
                  endAdornment: (
                    <InputAdornment position="start">
                      <Box
                        component="img"
                        src={BankLogo}
                        alt="bank"
                        sx={{ width: 20, height: 20 }}
                      />
                    </InputAdornment>
                  ),
                },
                htmlInput: {
                  style: { textAlign: 'center', letterSpacing: '2px' },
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
              value={shebaValue}
              onChange={(e) => {
                let cleaned = e.target.value.toUpperCase().replace(/[^IR0-9]/g, '');
                if (!cleaned.startsWith('IR')) {
                  cleaned = 'IR' + cleaned.replace(/IR/g, '');
                }
                cleaned = cleaned.slice(0, 26);
                setValue('sheba', cleaned);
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
          </Form>
        </Box>
      </DialogContent>
      <DialogActions>
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems="center" spacing={1.5}>
          <Button variant="outlined" onClick={modalCloseHandler}>
            {t('cancel')}
          </Button>
          <Button variant="contained">{t('register-and-review')}</Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
