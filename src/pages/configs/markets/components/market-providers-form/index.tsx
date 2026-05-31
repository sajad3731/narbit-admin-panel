import type { DetailsConfigFormValues } from '../../schema';

import { type FC, useEffect, useCallback } from 'react';
import { useWatch, useFieldArray, useFormContext } from 'react-hook-form';
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

import { Paper, Stack, Divider, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useListOfProviders } from 'src/domains/providers/hooks/useListOfProviders';
import { useSearchProvisions } from 'src/domains/provisions/hooks/useSearchProvisions';

import { LoadingSection } from 'src/components/loading-section';

import { ProviderItem } from './provider-item';

// ------------------------------------------------------------- //

export interface MarketProvidersFormProps {
  mode?: 'EDIT' | null;
  isLoading?: boolean;
}

export const MarketProvidersForm: FC<MarketProvidersFormProps> = ({ mode, isLoading }) => {
  const { t } = useTranslate('common');

  const { control, setValue } = useFormContext<DetailsConfigFormValues>();

  const baseCurrencyValue = useWatch({ control, name: 'baseCurrency' });
  const quoteCurrencyValue = useWatch({ control, name: 'quoteCurrency' });
  const strategyValue = useWatch({ control, name: 'strategy' });

  const { data: providers, isFetching: providersLoading } = useListOfProviders();
  const { data: provisions, isFetching: provisionsLoading } = useSearchProvisions(
    {
      page: 0,
      rowsPerPage: 100,
      isArchived: false,
      baseCurrency: baseCurrencyValue,
      quoteCurrency: quoteCurrencyValue,
    },
    { query: { enabled: Boolean(providers && baseCurrencyValue && quoteCurrencyValue) } }
  );

  const { fields, replace } = useFieldArray({
    control,
    name: 'provisions',
  });

  const watchedProvisions = useWatch({
    control,
    name: 'provisions',
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = fields.findIndex((item) => item.id === active.id);
    const newIndex = fields.findIndex((item) => item.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    const newFields = arrayMove(fields, oldIndex, newIndex);

    replace(newFields);

    newFields.forEach((_, index) => {
      setValue(`provisions.${index}.priority`, index + 1, { shouldDirty: true });
    });
  };

  const finalMergedListCreator = useCallback(() => {
    if (!providers?.length || !provisions) return;
    const normalized = providers.map((provider, index) => {
      const matchedProvision = provisions?.rows?.find(
        (provision) => provision.priceProviderId === provider.id
      );

      return {
        hasProvision: Boolean(matchedProvision),
        value: {
          name: provider.name,
          providerId: provider.id,
          provisionId: matchedProvision?.id || '',
          baseCurrency: matchedProvision?.baseCurrency ?? baseCurrencyValue,
          quoteCurrency: matchedProvision?.quoteCurrency ?? quoteCurrencyValue,
          priority: matchedProvision?.priority ?? index + 1,
          strategy: matchedProvision?.strategy ?? strategyValue,
          status: matchedProvision?.status ?? 'INACTIVE',
          coefficient: matchedProvision?.coefficient || '1',
        },
      };
    });

    // Keep configured provisions ordered by their saved priority (unconfigured
    // providers fall to the end in their natural order), so the list reflects
    // the order persisted on the backend rather than the providers-endpoint order.
    const ordered: DetailsConfigFormValues['provisions'] = normalized
      .sort((a, b) => {
        if (a.hasProvision !== b.hasProvision) return a.hasProvision ? -1 : 1;
        return (a.value.priority ?? 0) - (b.value.priority ?? 0);
      })
      .map((entry) => entry.value);

    replace(ordered);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers, provisions?.rows]);

  useEffect(() => {
    if (!providers || providers.length === 0) return;
    finalMergedListCreator();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers, provisions?.rows, watchedProvisions?.length]);

  return (
    <Paper sx={{ px: 3, py: 4, position: 'relative' }}>
      <LoadingSection show={providersLoading || provisionsLoading} />
      <Typography variant="body1" fontWeight="bold">
        {t('providers')}
      </Typography>
      {/* DnD Context */}
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
          <Stack direction="column" divider={<Divider flexItem />} mt={3} gap={3}>
            {fields?.map((item, index) => (
              <ProviderItem
                mode={mode}
                key={`provider items ${item.id}`}
                index={index}
                itemId={item.id}
              />
            ))}
          </Stack>
        </SortableContext>
      </DndContext>
    </Paper>
  );
};
