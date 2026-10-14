import type { DialogProps } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useTranslate } from '@/locales';
import { decimalize, fThousandSeparator } from '@/utils/number';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';
import { Copy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type {
  ManualFiatWithdrawInput,
  ManualFiatWithdrawValues,
} from './manual-fiat-withdraw-schema';
import { createManualFiatWithdrawSchema } from './manual-fiat-withdraw-schema';
import { useSearchPlatformBankAccounts } from '@/domains/configs/platform-bank-accounts/hooks/useSearchPlatformBankAccounts';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { useWithdrawal } from '@/domains/withdrawal/hooks/useWithdrawal';
import type { MappedSearchWithdrawals } from '@/domains/withdrawal/mappers/search-withdrawals.mapper';
import { useCompleteManualFiatWithdraw } from '@/domains/fiat/hooks/useCompleteManualFiatWithdraw';
import { toast } from 'sonner';

interface ManualFiatWithdrawModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

const ManualFiatWithdrawModal = ({ id, ...dialogProps }: ManualFiatWithdrawModalProps) => {
  const { t } = useTranslate('common');
  const [step, setStep] = useState<'INFO' | 'FORM'>('INFO');

  const { data: withdrawalData, isFetching } = useWithdrawal(id);

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    setStep('INFO');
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
      {step === 'INFO' && (
        <InfoStep
          closeFormHandler={closeFormHandler}
          changeStep={changeStep}
          withdrawalData={withdrawalData}
        />
      )}
      {step === 'FORM' && <FormStep closeFormHandler={closeFormHandler} fiatWithdrawId={id} />}
    </Dialog>
  );
};

export default ManualFiatWithdrawModal;

const InfoStep = ({
  closeFormHandler,
  changeStep,
  withdrawalData,
}: {
  closeFormHandler: () => void;
  changeStep: (step: 'INFO' | 'FORM') => void;
  withdrawalData: MappedSearchWithdrawals | undefined;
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
                {fThousandSeparator(
                  withdrawalData?.serviceFee
                    ? decimalize(withdrawalData?.amount)
                        .minus(withdrawalData?.serviceFee)
                        .toFixed(0)
                    : withdrawalData?.amount
                )}{' '}
                {t('toman')}
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="textSecondary">
                {t('destination-bank')}
              </Typography>
              <Stack direction="row" spacing={0.5}>
                <Typography variant="subtitle2">
                  {withdrawalData?.userBankAccount.bank_type_meta.persian_name}
                </Typography>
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
              <Typography variant="subtitle2">
                {withdrawalData?.userBankAccount.sheba_number}
              </Typography>
            </Box>
            <IconButton
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void copy(withdrawalData?.userBankAccount.sheba_number);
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
              <Typography variant="subtitle2">
                {withdrawalData?.userBankAccount.card_number ?? '-'}
              </Typography>
            </Box>
            <IconButton
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void copy(withdrawalData?.userBankAccount.card_number);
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

const FormStep = ({
  closeFormHandler,
  fiatWithdrawId,
}: {
  closeFormHandler: () => void;
  fiatWithdrawId: string | null | undefined;
}) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { t: tValidation } = useTranslate('validation');
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<ManualFiatWithdrawValues | null>(null);

  const schema = useMemo(() => createManualFiatWithdrawSchema(tValidation), [tValidation]);

  const form = useForm<ManualFiatWithdrawInput, unknown, ManualFiatWithdrawValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      trackingCode: '',
      file: undefined,
      sourceAccount: '',
      depositDate: '',
    },
  });

  const { mutate, isPending } = useCompleteManualFiatWithdraw();

  const date = useWatch({ control: form.control, name: 'depositDate' });

  const { data: platformBankAccounts } = useSearchPlatformBankAccounts({
    fiatTransferType: 'WITHDRAW',
    statusType: 'ACTIVE',
  });

  const sourceAccounts = platformBankAccounts?.rows.filter(
    (item) =>
      item.fiat_transfer_type === 'WITHDRAW' &&
      (item.transfer_method_type === 'ACCOUNT_TO_ACCOUNT' || item.transfer_method_type === 'MANUAL')
  );

  const onSubmit = (data: ManualFiatWithdrawValues) => {
    setPendingValues(data);
    setIsConfirmDialogOpen(true);
  };

  const colseConfirmDialogOpen = () => {
    setIsConfirmDialogOpen(false);
  };

  const handleConfirm = () => {
    if (!pendingValues || !fiatWithdrawId) return;

    mutate(
      {
        id: fiatWithdrawId,
        bank_transaction_id: pendingValues.trackingCode,
        platform_bank_account_config_uuid: pendingValues.sourceAccount,
        transferred_at: pendingValues.depositDate,
        receipt: pendingValues.file,
      },
      {
        onSuccess: () => {
          toast.success(tMessages('content.updated'));
          colseConfirmDialogOpen();
          closeFormHandler();
        },
        onError: () => {
          colseConfirmDialogOpen();
        },
      }
    );
  };

  return (
    <>
      <Form methods={form} onSubmit={form.handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack
            direction="column"
            sx={{
              rowGap: 3,
              paddingTop: '24px',
            }}
          >
            <Field.Select clearable name="sourceAccount" label={t('source-account')}>
              <MenuItem value="" sx={{ display: 'none' }} />
              {sourceAccounts?.map((item, index) => (
                <MenuItem
                  tabIndex={index}
                  key={item.platform_bank_account_config_uuid}
                  value={item.platform_bank_account_config_uuid}
                >
                  <Stack direction="row" spacing={1.5}>
                    <img
                      src={item.bank_type_meta.logo_url}
                      alt="bank-logo"
                      style={{ width: '16px', height: '16px' }}
                    />
                    <Typography>{item.sheba_number}</Typography>
                  </Stack>
                </MenuItem>
              ))}
            </Field.Select>
            <Field.DateTimePicker
              name="depositDate"
              label={t('deposit-date')}
              slotProps={{ textField: { fullWidth: true, required: true } }}
            />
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
            <Button variant="contained" type="submit">
              {t('submit')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
      <ConfirmDialog
        open={isConfirmDialogOpen}
        title={t('are-you-sure')}
        content={<Typography>{t('manual-submit-confirmation-message')}</Typography>}
        action={
          <Button
            variant="contained"
            loading={isPending}
            disabled={isPending}
            onClick={handleConfirm}
          >
            {t('yes-confirm')}
          </Button>
        }
        onClose={colseConfirmDialogOpen}
      />
    </>
  );
};
