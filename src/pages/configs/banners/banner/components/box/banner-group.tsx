import { Trash2, SquarePen } from 'lucide-react';
import { type FC, type ChangeEvent } from 'react';

import {
  Chip,
  Paper,
  Stack,
  Switch,
  Typography,
  IconButton,
  FormControlLabel,
} from '@mui/material';

import { useTranslate } from 'src/locales';

interface BannerGroupProps {
  link?: string | null;
  title?: string | null;
  onSwitch?: (newValue: boolean) => void;
  onDelete?: () => void;
  onEdit?: () => void;
  children?: any;
  isActive?: boolean | null;
}

export const BannerGroup: FC<BannerGroupProps> = ({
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
    | ((event: ChangeEvent<HTMLInputElement, Element>, checked: boolean) => void)
    | undefined = (_event, checked) => {
    if (onSwitch) onSwitch(checked);
    // if (!id) return;
    // updateUiComponent({ id, isActive: checked, priority: 0 });
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        alignItems="center"
        justifyContent="space-between"
        mb={2}
        gap={2}
      >
        <Stack direction="row" gap={1} alignItems="center">
          <Typography variant="subtitle1">{title || t('unknown')}</Typography>
          <Stack
            alignItems="center"
            justifyContent="center"
            pr={1}
            bgcolor={isActive ? 'success.lighter' : 'action.hover'}
            borderRadius={1}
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
        <Stack direction="row-reverse" gap={1} alignItems="center">
          <IconButton size="small" color="error" onClick={onDelete}>
            <Trash2 size={16} />
          </IconButton>
          <IconButton size="small" onClick={onEdit}>
            <SquarePen size={16} />
          </IconButton>
          <Chip size="small" color="info" label={`${t('banner-link')}: ${link ?? t('unknown')}`} />
        </Stack>
      </Stack>

      {children}
    </Paper>
  );
};
