import type { DialogProps } from '@mui/material';

import { X } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { type FC, useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Stack,
  Dialog,
  Button,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { buildPath } from 'src/utils/build-path';

import { useTranslate } from 'src/locales';
import { useSearchMarketConfigs } from 'src/domains/configs/markets/hooks/useSearchMarketConfigs';
import {
  CurrencyType,
  NarbitDomainLibModelsTypesOtcTypesStrategyType,
} from 'src/api/generated/api';

import { Form, Field } from 'src/components/hook-form';

import {
  getCreateFormSchema,
  createConfigDefaultValues,
  type CreateConfigFormValues,
} from '../../schema';

interface CreateMarketConfigModalProps extends DialogProps {}

export const CreateMarketConfigModal: FC<CreateMarketConfigModalProps> = ({ ...dialogProps }) => {
  // =============== STATES =============== //
  const [canCreateNewConfig, setCanCreateNewConfig] = useState<boolean>(false);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const { push } = useRouter();

  // =============== FORM =============== //
  const methods = useForm<CreateConfigFormValues>({
    resolver: zodResolver(getCreateFormSchema(t) as any),
    defaultValues: createConfigDefaultValues,
  });

  const baseCurrencyValue = useWatch({ control: methods.control, name: 'baseCurrency' });
  const quoteCurrencyValue = useWatch({ control: methods.control, name: 'quoteCurrency' });

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset(createConfigDefaultValues);
  };

  const onSubmit = (values: CreateConfigFormValues) => {
    const destination = buildPath(paths.configs.markets.root, values);
    push(destination);
  };

  // =============== API CALLS =============== //
  const { data: marketConfigs, isFetching: marketConfigsLoading } = useSearchMarketConfigs(
    {
      page: 1,
      rowsPerPage: 100,
      baseCurrency: baseCurrencyValue,
      // TODO: need to change the search market configs first
      // quoteCurrency: quoteCurrencyValue,
    },
    { query: { enabled: Boolean(baseCurrencyValue && quoteCurrencyValue) } }
  );

  // =============== CHECK EXIST DUPLICATE =============== //
  useEffect(() => {
    if (!baseCurrencyValue || !quoteCurrencyValue || !marketConfigs) return;
    if (marketConfigs.total > 0) {
      setCanCreateNewConfig(false);
    } else {
      setCanCreateNewConfig(true);
    }
  }, [baseCurrencyValue, marketConfigs, quoteCurrencyValue]);

  // =============== SET STRATEGY VALUE =============== //
  useEffect(() => {
    if (!quoteCurrencyValue) return;
    if (quoteCurrencyValue === 'IRR') {
      methods.setValue('strategy', 'TRIANGLE');
    } else if (quoteCurrencyValue === 'USDT') {
      methods.setValue('strategy', 'CROSS');
    } else {
      methods.setValue('strategy', '' as any);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteCurrencyValue]);

  // =============== RENDERS =============== //
  return (
    <Dialog {...dialogProps}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('create-new-market')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack direction="column" gap={2} py={3}>
            <Field.Select name="baseCurrency" label={t('base-currency')}>
              <option value="" style={{ display: 'none' }} />
              {Object.values(CurrencyType).map((item, index) => (
                <option
                  disabled={baseCurrencyValue === item || quoteCurrencyValue === item}
                  style={{ cursor: 'pointer' }}
                  tabIndex={index}
                  key={`baseCurrency select - ${item + index}`}
                  value={item}
                >
                  {item}
                </option>
              ))}
            </Field.Select>
            <Field.Select name="quoteCurrency" label={t('quote-currency')}>
              <option value="" style={{ display: 'none' }} />
              {Object.values(CurrencyType).map((item, index) => (
                <option
                  disabled={baseCurrencyValue === item || quoteCurrencyValue === item}
                  style={{ cursor: 'pointer' }}
                  tabIndex={index}
                  key={`quoteCurrency select - ${item + index}`}
                  value={item}
                >
                  {item}
                </option>
              ))}
            </Field.Select>
            <Field.Select disabled name="strategy" label={t('strategy')}>
              <option value="" style={{ display: 'none' }} />
              {Object.values(NarbitDomainLibModelsTypesOtcTypesStrategyType).map((item, index) => (
                <option
                  disabled
                  tabIndex={index}
                  key={`strategy id select - ${item + index}`}
                  value={item}
                >
                  {item}
                </option>
              ))}
            </Field.Select>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Button variant="outlined" onClick={closeFormHandler}>
              {t('cancel')}
            </Button>
            <Button
              variant="contained"
              type="submit"
              disabled={marketConfigsLoading}
              loading={marketConfigsLoading}
            >
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
