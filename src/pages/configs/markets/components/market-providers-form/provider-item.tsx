import type { DetailsConfigFormValues } from '../../schema';

import { type FC } from 'react';
import { Menu } from 'lucide-react';
import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { useWatch, useFormContext } from 'react-hook-form';

import { Chip, Stack, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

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
        sx={{ width: 170 }}
        size="small"
      />

      <Stack direction="row" alignItems="center" gap={1}>
        {mode === 'EDIT' ? (
          <Stack
            alignItems="center"
            justifyContent="center"
            pr={1}
            bgcolor={isActive ? 'success.lighter' : 'action.hover'}
            borderRadius={1}
          >
            <Field.Switch
              name={`provisions.${index}.status`}
              label={t(isActive ? 'active' : 'not-active')}
              slotProps={{
                controlLabel: {
                  typography: {
                    sx: {
                      color: isActive ? 'success.main' : 'action.disable',
                    },
                  },
                },
                switch: {
                  name: t(isActive ? 'active' : 'not-active'),
                  size: 'small',
                  color: isActive ? 'success' : 'default',
                },
              }}
            />
          </Stack>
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
