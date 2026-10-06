import type { DialogProps } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useTranslate } from '@/locales';
import { fThousandSeparator } from '@/utils/number';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import { Copy } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type {
  ManualFiatWithdrawInput,
  ManualFiatWithdrawValues} from './manual-fiat-withdraw-schema';
import {
  manualFiatWithdrawSchema
} from './manual-fiat-withdraw-schema';

const ManualFiatWithdrawModal = ({ ...dialogProps }: DialogProps) => {
  const { t } = useTranslate('common');
  const [step, setStep] = useState<'INFO' | 'FORM'>('INFO');

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  const changeStep = (value: 'INFO' | 'FORM') => {
    setStep(value);
  };

  return (
    <Dialog {...dialogProps} onClose={closeFormHandler}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('manual-withdraw-submit')}
      </DialogTitle>
      {step === 'INFO' && <InfoStep closeFormHandler={closeFormHandler} changeStep={changeStep} />}
      {step === 'FORM' && <FormStep closeFormHandler={closeFormHandler} />}
    </Dialog>
  );
};

export default ManualFiatWithdrawModal;

const InfoStep = ({
  closeFormHandler,
  changeStep,
}: {
  closeFormHandler: () => void;
  changeStep: (step: 'INFO' | 'FORM') => void;
}) => {
  const { t } = useTranslate('common');
  const { copy } = useCopyToClipboard();
  return (
    <>
      <DialogContent>
        <Stack direction="column" spacing={3} sx={{ padding: 3 }}>
          <Stack
            direction="row"
            spacing={1}
            sx={(theme) => ({
              borderBottom: '1px solid',
              borderBottomColor: theme.vars.palette.grey[400],
              paddingBottom: 3,
            })}
          >
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="textSecondary">
                {t('final-amount')}
              </Typography>
              <Typography variant="subtitle2">
                {fThousandSeparator(100000)} {t('toman')}
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="textSecondary">
                {t('destination-bank')}
              </Typography>
              <Stack direction="row" spacing={0.5}>
                <Typography variant="subtitle2">سامان</Typography>
              </Stack>
            </Box>
          </Stack>

          <Stack
            direction="row"
            sx={{
              width: '100%',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Box>
              <Typography variant="caption" color="textSecondary">
                {t('destination-sheba')}
              </Typography>
              <Typography variant="subtitle2">930550021980006761761001</Typography>
            </Box>
            <IconButton
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void copy('test');
              }}
            >
              <Copy size={24} />
            </IconButton>
          </Stack>

          <Stack
            direction="row"
            sx={{
              width: '100%',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Box>
              <Typography variant="caption" color="textSecondary">
                {t('destination-bank-card')}
              </Typography>
              <Typography variant="subtitle2">930550021980006761761001</Typography>
            </Box>
            <IconButton
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void copy('test');
              }}
            >
              <Copy size={24} />
            </IconButton>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" onClick={closeFormHandler}>
            {t('back')}
          </Button>
          <Button
            variant="contained"
            type="submit"
            onClick={() => {
              changeStep('FORM');
            }}
          >
            {t('continue')}
          </Button>
        </Stack>
      </DialogActions>
    </>
  );
};

const FormStep = ({ closeFormHandler }: { closeFormHandler: () => void }) => {
  const { t } = useTranslate('common');
  const form = useForm<ManualFiatWithdrawInput, unknown, ManualFiatWithdrawValues>({
    resolver: zodResolver(manualFiatWithdrawSchema),
    defaultValues: {
      trackingCode: '',
      file: undefined,
      sourceAccount: '',
    },
  });

  const onSubmit = (data: ManualFiatWithdrawValues) => {
    console.log(data);
    // data.amount is a number here
    // ...
  };

  return (
    <Form methods={form} onSubmit={form.handleSubmit(onSubmit)}>
      <DialogContent>
        <Stack
          direction="column"
          sx={{
            rowGap: 3,
            paddingTop: '24px',
          }}
        >
          <Field.Text required name="trackingCode" label={t('tracking-code')} />
          <Field.Upload
            sx={{
              width: '100%',
              height: 106,
            }}
            onDelete={() => form.resetField('file')}
            name="file"
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" onClick={closeFormHandler}>
            {t('cancel')}
          </Button>
          <Button
            variant="contained"
            type="submit"
            // onClick={() => {
            //   changeStep('FORM');
            // }}
          >
            {t('submit')}
          </Button>
        </Stack>
      </DialogActions>
    </Form>
  );
};
