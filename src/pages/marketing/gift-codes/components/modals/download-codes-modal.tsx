import type { MappedGiftCodeCampaign } from '@/domains/marketing/mappers/search-gift-code-campaigns.mapper';
import type { FC } from 'react';

import { Download } from 'lucide-react';

import { Box, Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { toJalali } from '@/utils/date';
import { isTomanDisplayCurrency, transformValue } from '@/utils/number';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { useExportGiftCodeCampaignCodes } from '@/domains/marketing/hooks/useExportGiftCodeCampaignCodes';

import { VerticalItem } from '@/components/vertical-item';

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
      // The sheet arrives as a binary blob with its own name and mime type —
      // the hook keeps both, so nothing here has to guess the format.
      const { blob, filename } = await mutateAsync(campaign.id);

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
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
                <VerticalItem
                  title={t('gift.codes-count')}
                  text={campaign ? transformValue(campaign.code_count) : '—'}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <VerticalItem
                  title={t('gift.gift-type')}
                  text={
                    campaign
                      ? isTomanDisplayCurrency(campaign.currency_type)
                        ? t('toman')
                        : campaign.currency_type
                      : '—'
                  }
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <VerticalItem
                  title={t('gift.gift-amount')}
                  text={campaign ? transformValue(campaign.reward_amount) : '—'}
                />
              </Box>
            </Stack>
            <Stack direction="row" spacing={2}>
              <Box sx={{ flex: 1 }}>
                <VerticalItem
                  title={t('gift.start-date')}
                  text={campaign ? toJalali(campaign.started_at, 'YYYY/MM/DD - HH:mm') : '—'}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <VerticalItem
                  title={t('gift.end-date')}
                  text={campaign ? toJalali(campaign.ended_at, 'YYYY/MM/DD - HH:mm') : '—'}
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
