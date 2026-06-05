import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useEffect, useMemo, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

import type { TabsOwnProps } from '@mui/material';
import { Box, Grid, Tab, Tabs } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form';
import { LoadingSection } from 'src/components/loading-section';

import { useSearchFiatConfigs } from 'src/domains/configs/fiat-configs/hooks/useSearchFiatConfigs';
import { useUpdateFiatConfigs } from 'src/domains/configs/fiat-configs/hooks/useUpdateFiatConfigs';
import { FiatConfigsTopBox } from './components/top-box';
import { defaultValues, getFormSchema } from './schema';

// ------------------------------------------------------------ //

type TABS_TYPE = 'WITHDRAW' | 'DEPOSIT';

export const FiatConfigs: FC = () => {
  const [selectedTab, setSelectedTab] = useState<TABS_TYPE>('DEPOSIT');
  const [editMode, setEditMode] = useState<boolean>(false);
  const { t } = useTranslate('common');

  const handleChange: TabsOwnProps['onChange'] = (_, newValue) => setSelectedTab(newValue);

  const { data, isFetching } = useSearchFiatConfigs();
  const { mutateAsync: updateFiat, isPending: updateFiatLoading } = useUpdateFiatConfigs(() => {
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
    const promises = values.items.map(({ level, id, ...element }: any) =>
      updateFiat({
        id,
        ...element,
      })
    );
    await Promise.all(promises);
  };

  useEffect(() => {
    if (!data?.rows || data.rows.length === 0) return;

    if (!editMode) {
      methods.reset({ items: data.rows });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.rows, editMode]);

  const cardsList = useMemo(() => {
    const result: {
      WITHDRAW: FormValues['items'];
      DEPOSIT: FormValues['items'];
    } = {
      WITHDRAW: [],
      DEPOSIT: [],
    };

    fields.forEach((_element, index) => {});

    // if (selectedTab === 'DEPOSIT') {
    //   result = fields.filter((i) => i.deposit_status_type) || [];
    // } else {
    //   result = fields.filter((i) => i.withdraw_status_type) || [];
    // }
    return result;
  }, [fields, selectedTab]);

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
            <FiatConfigsTopBox
              mode={editMode ? 'EDIT' : undefined}
              onEdit={() => setEditMode(true)}
              onCancel={() => {
                setEditMode(false);
                if (data?.rows) {
                  methods.reset({ items: data.rows });
                }
              }}
              isSubmitting={updateFiatLoading}
            />
          </Grid>
          <Tabs
            value={selectedTab}
            onChange={handleChange}
            variant="fullWidth"
            scrollButtons="auto"
            sx={{ borderBottom: 0.5, borderColor: 'divider', width: '100%' }}
          >
            <Tab value="DEPOSIT" label={t('deposits')} />
            <Tab value="WITHDRAW" label={t('withdrawals')} />
          </Tabs>
          {/* {cardsList.map((field, index) => {
            const item = data?.rows?.[index];

            if (!item) return null;

            return (
              <Grid size={{ xs: 12, md: 6 }} key={field.id}>
                <Paper sx={{ p: 3 }}>
                  <Stack direction="column" width="100%" rowGap={3}>
                    <Typography variant="body1" fontWeight="bold">
                      {t(`transfer-method-types.${field.}`)}
                    </Typography>
                    {}
                  </Stack>
                </Paper>
              </Grid>
            );
          })} */}
        </Grid>
      </Form>
    </Box>
  );
};
