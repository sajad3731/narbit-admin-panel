import { SquarePen, Trash2 } from 'lucide-react';
import { type ChangeEvent, type FC } from 'react';

import {
  Chip,
  FormControlLabel,
  IconButton,
  Paper,
  Stack,
  Switch,
  Typography,
} from '@mui/material';

import { useTranslate } from '@/locales';

// Each action renders only when its handler is supplied, so the caller hides an
// action the user lacks the permission for by leaving the handler off.
interface GroupCardProps {
  link?: string | null;
  title?: string | null;
  onSwitch?: (newValue: boolean) => void;
  onDelete?: () => void;
  onEdit?: () => void;
  children?: any;
  isActive?: boolean | null;
}

export const GroupCard: FC<GroupCardProps> = ({
  title,
  link,
  children,
  onSwitch,
  onDelete,
  onEdit,
  isActive,
}) => {
  const { t } = useTranslate();

  const switchBtnOnChange:
    ((event: ChangeEvent<HTMLInputElement, Element>, checked: boolean) => void) | undefined = (
    _event,
    checked
  ) => {
    if (onSwitch) onSwitch(checked);
  };

  return (
    <Paper sx={{ p: 3, maxWidth: 1006, mx: 'auto' }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
          gap: 2,
        }}
      >
        <Stack
          direction="row"
          sx={{
            gap: 1,
            alignItems: 'center',
          }}
        >
          <Typography variant="subtitle1">{title || '-'}</Typography>
          <Stack
            sx={{
              alignItems: 'center',
              justifyContent: 'center',
              pr: 1,
              bgcolor: isActive ? 'success.lighter' : 'action.hover',
              borderRadius: 1,
            }}
          >
            <FormControlLabel
              disabled={!onSwitch}
              sx={{ m: 0.5 }}
              slotProps={{
                typography: {
                  sx: {
                    color: isActive ? 'success.main' : 'action.disable',
                  },
                },
              }}
              control={
                <Switch
                  name={t(isActive ? 'active' : 'not-active')}
                  size="small"
                  color={isActive ? 'success' : 'default'}
                  checked={!!isActive}
                  onChange={switchBtnOnChange}
                />
              }
              label={t(isActive ? 'active' : 'not-active')}
            />
          </Stack>
        </Stack>
        <Stack
          direction="row-reverse"
          sx={{
            gap: 1,
            alignItems: 'center',
          }}
        >
          {onDelete && (
            <IconButton size="small" color="error" onClick={onDelete}>
              <Trash2 size={16} />
            </IconButton>
          )}
          {onEdit && (
            <IconButton size="small" onClick={onEdit}>
              <SquarePen size={16} />
            </IconButton>
          )}
          <Chip size="small" color="info" label={`${t('banner-link')}: ${link ?? '-'}`} />
        </Stack>
      </Stack>
      {children}
    </Paper>
  );
};
