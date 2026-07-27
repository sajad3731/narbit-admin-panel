import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { type FC, useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  type DialogProps,
  DialogTitle,
  IconButton,
  type TabsProps,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';

import { normalizeCardNumber, normalizeShebaNumber } from '@/utils/bank';
import { cleanEmptyParams } from '@/utils/params';

import { useCreateBankAccount } from '@/domains/bank-account/hooks/useAddBankAccount';
import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import type { CreateBankAccountRestInputDTOV1 } from '@/api/generated/api';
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
        borderRadius: 2,
        p: 0.5,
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

  // ==================== HANDLE CLOSE MODAL ==================== //
  const modalCloseHandler = () => {
    if (!props.onClose) return;
    props.onClose({}, 'escapeKeyDown');
    reset();
  };

  // ==================== TAB ==================== //
  const handleChangeTab = useCallback(
    (_event: React.SyntheticEvent, newValue: typeof inputType) => {
      setInputType((prevState) => newValue ?? prevState);
      methods.reset(defaultValues);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [defaultValues]
  );

  // ==================== API CALL ==================== //
  const { mutate: createBankAccount, isPending } = useCreateBankAccount(modalCloseHandler);

  // ==================== FORM ==================== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getValidationSchema(t)),
    defaultValues,
  });
  const { handleSubmit, reset } = methods;

  const onSubmit = (values: FormValues) => {
    try {
      const enhancedValues = cleanEmptyParams({
        user_uuid: userId,
        card_number: normalizeCardNumber(values.card_number),
        sheba_number: normalizeShebaNumber(values.sheba_number),
      }) as CreateBankAccountRestInputDTOV1;

      createBankAccount(enhancedValues);
    } catch (error) {
      console.error(error);
    }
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
            <Field.CardNumber
              name="card_number"
              label={t('card-number')}
              sx={{
                display: inputType === 'CARD' ? 'inline-block' : 'none',
              }}
            />
            <Field.ShebaNumber
              sx={{
                display: inputType === 'SHEBA' ? 'inline-block' : 'none',
              }}
              name="sheba_number"
              label={t('sheba-number')}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button type="button" variant="outlined" onClick={modalCloseHandler}>
            {t('cancel')}
          </Button>
          <Button type="submit" variant="contained" loading={isPending}>
            {t('register-and-review')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
