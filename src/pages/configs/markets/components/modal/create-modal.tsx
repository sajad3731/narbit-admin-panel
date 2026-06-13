import type { DialogProps } from '@mui/material';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { type FC, useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
} from '@mui/material';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { buildPath } from 'src/utils/params';

import { StrategyType } from 'src/api/generated/api';
import { useSearchMarketConfigs } from 'src/domains/configs/markets/hooks/useSearchMarketConfigs';
import { useTranslate } from 'src/locales';

import { Field, Form } from 'src/components/hook-form';

import { toast } from 'src/components/snackbar';

import { CurrenciesAutoComplete } from 'src/components/currencies-auto-complete';
import {
  createConfigDefaultValues,
  type CreateConfigFormValues,
  getCreateFormSchema,
} from '../../schema';

interface CreateMarketConfigModalProps extends DialogProps {}

export const CreateMarketConfigModal: FC<CreateMarketConfigModalProps> = ({ ...dialogProps }) => {
  // =============== STATES =============== //
  const [canCreateNewConfig, setCanCreateNewConfig] = useState<boolean>(false);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const { t: m_t } = useTranslate('messages');
  const { push } = useRouter();

  // =============== FORM =============== //
  const methods = useForm<CreateConfigFormValues>({
    resolver: zodResolver(getCreateFormSchema(t) as any),
    defaultValues: createConfigDefaultValues,
  });

  const baseCurrencyValue = useWatch({ control: methods.control, name: 'baseCurrency' });
  const quoteCurrencyValue = useWatch({ control: methods.control, name: 'quoteCurrency' });
  const strategyValue = useWatch({ control: methods.control, name: 'strategy' });

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset(createConfigDefaultValues);
  };

  const onSubmit = (values: CreateConfigFormValues) => {
    if (!canCreateNewConfig) {
      toast.error(m_t('configs.market.this-market-config-is-already-exist'));
      return;
    }
    const destination = buildPath(paths.configs.markets.create, values);
    push(destination);
  };

  // =============== API CALLS =============== //
  const { data: marketConfigs, isFetching: marketConfigsLoading } = useSearchMarketConfigs(
    {
      page: 0,
      rowsPerPage: 100,
      baseCurrency: baseCurrencyValue,
      quoteCurrency: quoteCurrencyValue,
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
  }, [baseCurrencyValue, marketConfigs, quoteCurrencyValue, canCreateNewConfig]);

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
          <Stack
            direction="column"
            sx={{
              gap: 2,
              py: 3,
            }}
          >
            <CurrenciesAutoComplete name="baseCurrency" />
            <CurrenciesAutoComplete name="quoteCurrency" showOnlyQuote />
            <Field.Select disabled name="strategy" label={t('strategy')}>
              <MenuItem value="" sx={{ display: 'none' }} />
              {Object.values(StrategyType).map((item, index) => (
                <MenuItem
                  disabled
                  tabIndex={index}
                  key={`strategy id select - ${item + index}`}
                  value={item}
                >
                  {item}
                </MenuItem>
              ))}
            </Field.Select>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: 'center',
            }}
          >
            <Button variant="outlined" onClick={closeFormHandler}>
              {t('cancel')}
            </Button>
            <Button
              variant="contained"
              type="submit"
              disabled={marketConfigsLoading || !strategyValue}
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
