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
import { FiatConfigCard } from './components/fiat-config-card';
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
    const originalById = new Map((data?.rows ?? []).map((row: any) => [row.id, row]));

    // Only submit rows whose values actually changed.
    const changedItems = values.items.filter(({ id, ...element }: any) => {
      const original = originalById.get(id);
      if (!original) return true;
      return Object.keys(element).some((key) => element[key] !== (original as any)[key]);
    });

    if (changedItems.length === 0) {
      setEditMode(false);
      return;
    }

    const promises = changedItems.map(({ id, ...element }: any) =>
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

  // INSTANT is the only withdrawal method; every other transfer method is a deposit method.
  const groupedCards = useMemo(() => {
    const result: Record<TABS_TYPE, { index: number; transferMethodType: string }[]> = {
      WITHDRAW: [],
      DEPOSIT: [],
    };

    data?.rows?.forEach((row, index) => {
      const tab: TABS_TYPE = row.transfer_method_type === 'INSTANT' ? 'WITHDRAW' : 'DEPOSIT';
      result[tab].push({ index, transferMethodType: row.transfer_method_type });
    });

    return result;
  }, [data?.rows]);

  const visibleCards = groupedCards[selectedTab];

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
          {visibleCards.map(({ index, transferMethodType }) => (
            <Grid size={{ xs: 12, md: 6 }} key={fields[index]?.id ?? index}>
              <FiatConfigCard
                index={index}
                type={selectedTab}
                editMode={editMode}
                title={t(`fiat-config-titles.${transferMethodType}`)}
              />
            </Grid>
          ))}
        </Grid>
      </Form>
    </Box>
  );
};
