import type { FC } from 'react';
import type { GiftUniqueCodeRow } from '@/types/gift-code.types';

import { Download } from 'lucide-react';

import { Box, Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { toJalali } from '@/utils/date';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { DetailRow } from '@/components/detail-row';

interface DownloadCodesModalProps {
  open: boolean;
  onClose: () => void;
  row: GiftUniqueCodeRow | null;
}

/**
 * Recap of a unique-code batch, with the sheet of generated codes behind the
 * primary action — the codes themselves are never listed on screen.
 */
export const DownloadCodesModal: FC<DownloadCodesModalProps> = ({ open, onClose, row }) => {
  const { t } = useTranslate('common');

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('gift.codes-sheet')}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ bgcolor: 'background.neutral', borderRadius: 1, p: 2 }}>
          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <Box sx={{ flex: 1 }}>
                <DetailRow label={t('gift.codes-count')} value={row?.codesCount ?? '—'} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <DetailRow label={t('gift.gift-type')} value={row?.currencyType ?? '—'} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <DetailRow label={t('gift.gift-amount')} value={row?.giftAmount ?? '—'} />
              </Box>
            </Stack>
            <Stack direction="row" spacing={2}>
              <Box sx={{ flex: 1 }}>
                <DetailRow
                  label={t('gift.start-date')}
                  value={row ? toJalali(row.startAt, 'YYYY/MM/DD - HH:mm') : '—'}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <DetailRow
                  label={t('gift.end-date')}
                  value={row ? toJalali(row.endAt, 'YYYY/MM/DD - HH:mm') : '—'}
                />
              </Box>
            </Stack>
          </Stack>
        </Box>
      </DialogContent>
      <DialogActions>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Button variant="outlined" onClick={onClose}>
            {t('back')}
          </Button>
          {/* TODO(api): download the sheet once the gift-code endpoints exist. */}
          <Button variant="contained" startIcon={<Download size={16} />}>
            {t('gift.download-codes-sheet')}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
