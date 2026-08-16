import type { FC } from 'react';
import type { GiftCodesFiltersValues } from '../schema';

import { CirclePlus, FileSpreadsheet, Settings } from 'lucide-react';

import { Button, MenuItem, Stack, TextField } from '@mui/material';

import { useTranslate } from '@/locales';

import { GIFT_CODE_STATUS, GIFT_CODE_TYPE } from '@/constants/selects';

interface GiftCodesToolbarProps {
  filters: GiftCodesFiltersValues;
  onFilters: (filters: GiftCodesFiltersValues) => void;
  onCreate: () => void;
  onExport: () => void;
  /** Only the fixed-code tab draws against the shared social cap. */
  onEditSocialCap?: () => void;
}

/**
 * Filters on one side, the tab's actions on the other. Both tabs filter by the
 * same three things, so they share this row.
 */
export const GiftCodesToolbar: FC<GiftCodesToolbarProps> = ({
  filters,
  onFilters,
  onCreate,
  onExport,
  onEditSocialCap,
}) => {
  const { t } = useTranslate('common');

  return (
    <Stack
      direction="row"
      sx={{
        p: 2,
        gap: 2,
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
      }}
    >
      <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="contained" startIcon={<CirclePlus size={18} />} onClick={onCreate}>
          {t('gift.new-code')}
        </Button>
        {onEditSocialCap && (
          <Button variant="outlined" startIcon={<Settings size={18} />} onClick={onEditSocialCap}>
            {t('gift.social-cap')}
          </Button>
        )}
        <Button color="inherit" startIcon={<FileSpreadsheet size={18} />} onClick={onExport}>
          {t('gift.download-excel')}
        </Button>
      </Stack>

      <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField
          select
          label={t('gift.code-type')}
          value={filters.codeType}
          onChange={(event) =>
            onFilters({
              ...filters,
              codeType: event.target.value as GiftCodesFiltersValues['codeType'],
            })
          }
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="">{t('all')}</MenuItem>
          {GIFT_CODE_TYPE.map(({ label, value }) => (
            <MenuItem key={value} value={value}>
              {t(label)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('status')}
          value={filters.status}
          onChange={(event) =>
            onFilters({
              ...filters,
              status: event.target.value as GiftCodesFiltersValues['status'],
            })
          }
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="">{t('all')}</MenuItem>
          {GIFT_CODE_STATUS.map(({ label, value }) => (
            <MenuItem key={value} value={value}>
              {t(label)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label={t('search')}
          value={filters.search}
          onChange={(event) => onFilters({ ...filters, search: event.target.value })}
          sx={{ minWidth: 200 }}
        />
      </Stack>
    </Stack>
  );
};
