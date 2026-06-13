import type { DetailsConfigFormValues } from '../../schema';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Menu } from 'lucide-react';
import { type FC } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { IconButton, Stack, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';
import { RHFEnumSwitchWrapper } from 'src/components/rhf-enum-switch-wrapper';
import { toast } from 'src/components/snackbar';
import { TChip } from 'src/components/translated-chip';
import { BooleanChipMapper } from 'src/constants/chips';

type ProviderItemProps = {
  mode?: 'EDIT' | null;
  index: number;
  itemId: string;
};

export const ProviderItem: FC<ProviderItemProps> = ({ index, mode, itemId }) => {
  const { t } = useTranslate('common');
  const { t: m_t } = useTranslate('messages');
  const { control, getValues, setValue } = useFormContext<DetailsConfigFormValues>();

  const item = useWatch({ control, name: `provisions.${index}` });

  const isActive = item?.status === 'ACTIVE';
  const name = item?.name;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: itemId,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <Stack
      ref={setNodeRef}
      style={style}
      direction="row"
      {...attributes}
      sx={{
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <Field.Text
        disabled={mode !== 'EDIT'}
        name={`provisions.${index}.coefficient`}
        label={t('price-coefficient')}
        sx={{ width: { xs: 130, sm: 170 } }}
        size="small"
        type="number"
      />
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          gap: 1,
        }}
      >
        {mode === 'EDIT' ? (
          <RHFEnumSwitchWrapper
            name={`provisions.${index}.status`}
            activeEnum="ACTIVE"
            inactiveEnum="INACTIVE"
            activeLabel={t('active')}
            inactiveLabel={t('not-active')}
            onBeforeChange={(nextValue) => {
              // When deactivating the last active provision, an ACTIVE market can no
              // longer satisfy the "at least one active provision" invariant, so flip
              // the market to inactive and let the user know.
              if (nextValue !== 'INACTIVE') return;

              const provisions = getValues('provisions');
              const anotherActive = provisions?.some(
                (provision, i) => i !== index && provision?.status === 'ACTIVE'
              );

              if (!anotherActive && getValues('status') === 'ACTIVE') {
                setValue('status', 'INACTIVATED_BY_ADMIN', { shouldDirty: true });
                toast.info(m_t('configs.market.deactivated-due-to-no-active-provision'));
              }
            }}
          />
        ) : (
          <TChip {...BooleanChipMapper[`${isActive}`]} />
        )}

        <Typography
          sx={{
            pl: 1,
          }}
        >
          {name}
        </Typography>

        {mode === 'EDIT' && (
          <IconButton
            disableRipple
            disableTouchRipple
            {...listeners}
            sx={{ cursor: 'grab' }}
            aria-label={t('reorder')}
          >
            <Menu />
          </IconButton>
        )}
      </Stack>
    </Stack>
  );
};
