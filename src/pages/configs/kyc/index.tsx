import type { FormValues } from './schema';

import { type FC, useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';

import { Box, Grid, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { useSearchKycLimitationConfigs } from '@/domains/configs/kyc/hooks/useSearchKycLimitationConfigs';
import { useUpdateKycLimitationConfigs } from '@/domains/configs/kyc/hooks/useUpdateKycLimitationConfigs';

import { Form, Field } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';

import { defaultValues, getFormSchema } from './schema';
import { KycLimitationConfigsTopBox } from './components/top-box';
import { KycLimitationCard } from './components/kyc-limitation-card';

// ------------------------------------------------------------ //

const KycLimitationConfigs: FC = () => {
  const [editMode, setEditMode] = useState<boolean>(false);
  const { t } = useTranslate('common');

  const { data, isFetching } = useSearchKycLimitationConfigs();
  const { mutateAsync: updateKycLimitation, isPending: updateKycLimitationLoading } =
    useUpdateKycLimitationConfigs(() => {
      setEditMode(false);
    });

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t, data?.total || 0) as any),
    defaultValues,
  });

  const { fields } = useFieldArray({
    control: methods.control,
    name: 'items',
  });

  const onSubmit = async (values: FormValues) => {
    const originalById = new Map((data?.rows ?? []).map((row: any) => [row.id, row]));

    const changedItems = values.items.filter(({ id, level, ...element }: any) => {
      const original = originalById.get(id);
      if (!original) return true;
      return Object.keys(element).some((key) => element[key] !== (original as any)[key]);
    });

    if (changedItems.length === 0) {
      setEditMode(false);
      return;
    }

    const promises = changedItems.map(({ level, id, ...element }: any) =>
      updateKycLimitation({
        id,
        ...element,
      })
    );

    // A rejected update (e.g. a 409 conflict when the config changed elsewhere)
    // is already toasted by the axios interceptor; swallow it here so edit mode
    // stays open with the user's values instead of throwing.
    try {
      await Promise.all(promises);
    } catch {
      // keep the form in edit mode
    }
  };

  useEffect(() => {
    if (!data?.rows || data.rows.length === 0) return;

    if (!editMode) {
      methods.reset({ items: data.rows });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.rows, editMode]);

  return (
    <Box sx={{ position: 'relative' }}>
      <LoadingSection
        show={isFetching}
        stackProps={{
          sx: {
            minWidth: '100%',
            minHeight: 300,
          },
        }}
      />
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <Grid container sx={{ position: 'relative', width: '100%' }} spacing={3}>
          <Grid size={{ xs: 12 }}>
            <KycLimitationConfigsTopBox
              mode={editMode ? 'EDIT' : undefined}
              onEdit={() => setEditMode(true)}
              onCancel={() => {
                setEditMode(false);
                if (data?.rows) {
                  methods.reset({ items: data.rows });
                }
              }}
              isSubmitting={updateKycLimitationLoading}
            />
          </Grid>

          {fields.map((field, index) => {
            const kycLevel = data?.rows?.[index];
            if (!kycLevel) return null;

            return (
              <Grid size={{ xs: 12, md: 6 }} key={field.id}>
                <KycLimitationCard
                  mode={editMode ? 'EDIT' : undefined}
                  title={t(`kyc-level.${kycLevel.level}`)}
                  deposit={
                    <Stack
                      direction="column"
                      sx={{
                        gap: 3,
                      }}
                    >
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 'bold',
                        }}
                      >
                        {t('cryptocurrency-deposit')}
                      </Typography>
                      <Field.Text
                        name={`items.${index}.crypto_maximum_deposit_amount_24h_irr`}
                        label={t('cryptocurrency-deposit-limit-in-24-hours')}
                        type="number"
                        disabled={!editMode || kycLevel.crypto_deposit_status_type === 'INACTIVE'}
                      />
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 'bold',
                        }}
                      >
                        {t('toman-deposit')}
                      </Typography>
                      <Field.Text
                        name={`items.${index}.fiat_maximum_deposit_amount_24h_irr`}
                        label={t('toman-deposit-limit-in-24-hours')}
                        type="number"
                        disabled={!editMode || kycLevel.fiat_deposit_status_type === 'INACTIVE'}
                      />
                    </Stack>
                  }
                  withdraw={
                    <Stack
                      direction="column"
                      sx={{
                        gap: 3,
                      }}
                    >
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 'bold',
                        }}
                      >
                        {t('cryptocurrency-withdrawals')}
                      </Typography>
                      <Field.Text
                        name={`items.${index}.crypto_maximum_withdraw_amount_24h_irr`}
                        label={t('cryptocurrency-withdrawal-limit-in-24-hours')}
                        type="number"
                        disabled={!editMode || kycLevel.crypto_withdraw_status_type === 'INACTIVE'}
                      />
                      <Field.Text
                        name={`items.${index}.crypto_maximum_automatic_withdraw_amount_24h_irr`}
                        label={t('cryptocurrency-automatic-withdrawal-limit-in-24-hours')}
                        type="number"
                        disabled={!editMode || kycLevel.crypto_withdraw_status_type === 'INACTIVE'}
                      />
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 'bold',
                        }}
                      >
                        {t('toman-withdrawal')}
                      </Typography>
                      <Field.Text
                        name={`items.${index}.fiat_maximum_withdraw_amount_24h_irr`}
                        label={t('toman-withdrawal-limit-in-24-hours')}
                        type="number"
                        disabled={!editMode || kycLevel.fiat_withdraw_status_type === 'INACTIVE'}
                      />
                      <Field.Text
                        name={`items.${index}.fiat_maximum_automatic_withdraw_amount_24h_irr`}
                        label={t('toman-automatic-withdrawal-limit-in-24-hours')}
                        type="number"
                        disabled={!editMode || kycLevel.fiat_withdraw_status_type === 'INACTIVE'}
                      />
                    </Stack>
                  }
                />
              </Grid>
            );
          })}
        </Grid>
      </Form>
    </Box>
  );
};

export default KycLimitationConfigs;
