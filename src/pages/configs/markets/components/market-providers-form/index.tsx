import type { DetailsConfigFormValues } from '../../schema';

import { closestCenter, DndContext, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { type FC, useCallback, useEffect, useRef } from 'react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';

import { Divider, Paper, Stack, Typography } from '@mui/material';

import { useSearchProviders } from '@/domains/providers/hooks/useSearchProviders';
import { useSearchProvisions } from '@/domains/provisions/hooks/useSearchProvisions';
import { useTranslate } from '@/locales';

import { LoadingSection } from '@/components/loading-section';

import { ProviderItem } from './provider-item';

// ------------------------------------------------------------- //

export interface MarketProvidersFormProps {
  mode?: 'EDIT' | null;
  isLoading?: boolean;
}

export const MarketProvidersForm: FC<MarketProvidersFormProps> = ({ mode, isLoading }) => {
  const { t } = useTranslate('common');

  const { control, setValue, getValues } = useFormContext<DetailsConfigFormValues>();

  const baseCurrencyValue = useWatch({ control, name: 'baseCurrency' });
  const quoteCurrencyValue = useWatch({ control, name: 'quoteCurrency' });
  const strategyValue = useWatch({ control, name: 'strategy' });

  const { data: providers, isFetching: providersLoading } = useSearchProviders();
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

  // Signature of the backend data we last seeded the form from. Seeding re-runs
  // only when this signature changes (fresh backend data arrived, e.g. on edit
  // load or navigating between markets) or when the list is empty (initial mount
  // / after a form reset). It never re-runs merely because the user edited a row,
  // so Active toggles, coefficients and manual ordering are preserved.
  const lastSeedSignatureRef = useRef<string | null>(null);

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
    // Priorities are then renumbered by position, as a drag does: an unconfigured
    // provider's index-based fallback could otherwise repeat a saved priority.
    const ordered: DetailsConfigFormValues['provisions'] = normalized
      .sort((a, b) => {
        if (a.hasProvision !== b.hasProvision) return a.hasProvision ? -1 : 1;
        return (a.value.priority ?? 0) - (b.value.priority ?? 0);
      })
      .map((entry, index) => ({ ...entry.value, priority: index + 1 }));

    replace(ordered);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers, provisions?.rows]);

  useEffect(() => {
    if (!providers?.length || !provisions) return;

    // Content-based signature (not object identity) so render churn alone never
    // re-seeds, but genuinely new backend data does.
    const seedSignature = JSON.stringify({
      providerIds: providers.map((provider) => provider.id),
      provisions: provisions.rows?.map((row) => ({
        providerId: row.priceProviderId,
        priority: row.priority,
        status: row.status,
        coefficient: row.coefficient,
      })),
    });

    const currentProvisions = getValues('provisions');
    const listIsEmpty = !currentProvisions || currentProvisions.length === 0;
    const backendDataChanged = lastSeedSignatureRef.current !== seedSignature;

    // Preserve user edits: skip when the list is already populated and the backend
    // data hasn't changed.
    if (!listIsEmpty && !backendDataChanged) return;

    lastSeedSignatureRef.current = seedSignature;
    finalMergedListCreator();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers, provisions?.rows, watchedProvisions?.length]);

  return (
    <Paper sx={{ px: 3, py: 4, position: 'relative' }}>
      <LoadingSection show={providersLoading || provisionsLoading} />
      <Typography
        variant="body1"
        sx={{
          fontWeight: 'bold',
        }}
      >
        {t('providers')}
      </Typography>
      {/* DnD Context */}
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
          <Stack
            direction="column"
            divider={<Divider flexItem />}
            sx={{
              mt: 3,
              gap: 3,
            }}
          >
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
