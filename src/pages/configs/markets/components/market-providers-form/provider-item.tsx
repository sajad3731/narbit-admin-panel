import type { DetailsConfigFormValues } from '../../schema';

import { type FC } from 'react';
import { Menu } from 'lucide-react';
import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { useWatch, useFormContext } from 'react-hook-form';

import { Chip, Stack, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';
import { RHFEnumSwitchWrapper } from 'src/components/rhf-enum-switch-wrapper';

type ProviderItemProps = {
  mode?: 'EDIT' | null;
  index: number;
  itemId: string;
};

export const ProviderItem: FC<ProviderItemProps> = ({ index, mode, itemId }) => {
  const { t } = useTranslate('common');
  const { control } = useFormContext<DetailsConfigFormValues>();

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
      alignItems="center"
      justifyContent="space-between"
      {...attributes}
    >
      <Field.Text
        disabled={mode !== 'EDIT'}
        name={`provisions.${index}.coefficient`}
        label={t('price-coefficient')}
        sx={{ width: { xs: 130, sm: 170 } }}
        size="small"
        type="number"
      />

      <Stack direction="row" alignItems="center" gap={1}>
        {mode === 'EDIT' ? (
          <RHFEnumSwitchWrapper
            name={`provisions.${index}.status`}
            activeEnum="ACTIVE"
            inactiveEnum="INACTIVE"
            activeLabel={t('active')}
            inactiveLabel={t('not-active')}
          />
        ) : (
          <Chip
            size="small"
            label={t(isActive ? 'active' : 'not-active')}
            color={isActive ? 'success' : 'default'}
          />
        )}

        <Typography pl={1}>{name}</Typography>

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
