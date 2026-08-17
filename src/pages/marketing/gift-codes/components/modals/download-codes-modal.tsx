import type { FC } from 'react';
import type { MappedGiftCodeCampaign } from '@/domains/marketing/mappers/search-gift-code-campaigns.mapper';

import { Download } from 'lucide-react';

import { Box, Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { toJalali } from '@/utils/date';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { useExportGiftCodeCampaignCodes } from '@/domains/marketing/hooks/useExportGiftCodeCampaignCodes';

import { DetailRow } from '@/components/detail-row';

interface DownloadCodesModalProps {
  open: boolean;
  onClose: () => void;
  campaign: MappedGiftCodeCampaign | null;
}

/**
 * Recap of a unique-code batch, with the sheet of generated codes behind the
 * primary action — the codes themselves are never listed on screen.
 */
export const DownloadCodesModal: FC<DownloadCodesModalProps> = ({ open, onClose, campaign }) => {
  const { t } = useTranslate('common');
  const { mutateAsync, isPending } = useExportGiftCodeCampaignCodes();

  const handleDownload = async () => {
    if (!campaign) return;

    try {
      const payload = await mutateAsync(campaign.id);

      // The endpoint declares `application/json` with an open schema, so what
      // comes back may be the sheet as text or a JSON body. Save text as-is and
      // serialize anything else, rather than guessing wrong and corrupting it.
      const isText = typeof payload === 'string';
      const blob = new Blob([isText ? payload : JSON.stringify(payload, null, 2)], {
        type: isText ? 'text/csv;charset=utf-8;' : 'application/json;charset=utf-8;',
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `gift-codes-${campaign.id}.${isText ? 'csv' : 'json'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // global toast handled by the axios interceptor
    }
  };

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
                <DetailRow label={t('gift.codes-count')} value={campaign?.codeCount ?? '—'} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <DetailRow label={t('gift.gift-type')} value={campaign?.currencyType ?? '—'} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <DetailRow label={t('gift.gift-amount')} value={campaign?.rewardAmount ?? '—'} />
              </Box>
            </Stack>
            <Stack direction="row" spacing={2}>
              <Box sx={{ flex: 1 }}>
                <DetailRow
                  label={t('gift.start-date')}
                  value={campaign ? toJalali(campaign.startAt, 'YYYY/MM/DD - HH:mm') : '—'}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <DetailRow
                  label={t('gift.end-date')}
                  value={campaign ? toJalali(campaign.endAt, 'YYYY/MM/DD - HH:mm') : '—'}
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
          <Button
            variant="contained"
            startIcon={<Download size={16} />}
            loading={isPending}
            onClick={handleDownload}
          >
            {t('gift.download-codes-sheet')}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
