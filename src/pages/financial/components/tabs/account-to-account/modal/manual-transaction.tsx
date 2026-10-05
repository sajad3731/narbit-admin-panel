import { DialogProps } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { useTranslate } from '@/locales';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import {
  ManualTransactionInput,
  manualTransactionSchema,
  ManualTransactionValues,
} from './manual-transaction-schema';

const SourceShebaList = [
  {
    label: 'IR384732847',
    value: 'IR384732847',
  },
  {
    label: 'IR26262',
    value: 'IR384732847',
  },
];

const ManualTransaction = ({ id, ...dialogProps }: DialogProps) => {
  const { t } = useTranslate('common');

  const form = useForm<ManualTransactionInput, unknown, ManualTransactionValues>({
    resolver: zodResolver(manualTransactionSchema),
    defaultValues: {
      userMobile: '',
      sourceSheba: '',
      destinationAccount: '',
      amount: '',
      trackingCode: '',
      file: undefined,
    },
  });

  const onSubmit = (data: ManualTransactionValues) => {
    console.log(data);
    // data.amount is a number here
    const formData = new FormData();
    formData.append('file', data.file);
    // ...
  };

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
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
        {t('manual-transaction-registration')}
      </DialogTitle>
      <Form methods={form} onSubmit={form.handleSubmit(onSubmit)}>
        <DialogContent sx={{ position: 'relative' }} className="ss02">
          <Stack
            direction="column"
            sx={{
              rowGap: 3,
              paddingTop: '24px',
            }}
          >
            <Field.Text required name="userMobile" label={t('user-phone-number')} />
            <Field.Select clearable name="sourceSheba" label={t('origin-sheba-number')}>
              <MenuItem value="" sx={{ display: 'none' }} />
              {SourceShebaList.map(({ label, value }, index) => (
                <MenuItem
                  tabIndex={index}
                  key={`parent id select - ${value + index}`}
                  value={value}
                >
                  {label}
                </MenuItem>
              ))}
            </Field.Select>
            <Field.Select clearable name="destinationAccount" label={t('destination-account')}>
              <MenuItem value="" sx={{ display: 'none' }} />
              {SourceShebaList.map(({ label, value }, index) => (
                <MenuItem
                  tabIndex={index}
                  key={`parent id select - ${value + index}`}
                  value={value}
                >
                  {label}
                </MenuItem>
              ))}
            </Field.Select>
            <Field.Text name="amount" type="number" label={t('deposit-amount')} />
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
              لغو
            </Button>
            <Button variant="contained" type="submit">
              تایید
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};

export default ManualTransaction;
