import type { MappedCryptoWithdrawal } from '@/domains/crypto/mappers/search-crypto-withdrawals.mapper';
import type { DialogProps } from '@mui/material';
import type { FC } from 'react';

import { QRCodeSVG } from 'qrcode.react';

import { Copy, X } from 'lucide-react';

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Stack,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { VerticalItem } from '@/components/vertical-item';

// ----------------------------------------------------------------------

interface TransferStepProps extends Omit<DialogProps, 'id'> {
  withdrawal?: MappedCryptoWithdrawal;
  networkLabel?: string | null;
  onContinue: () => void;
  onBack: () => void;
}

/**
 * First step of the manual flow: what to send and where. The address is shown
 * as a QR so it can be scanned straight into the wallet app the transfer is
 * made from — retyping a wallet address by hand is how funds get lost.
 */
export const TransferStep: FC<TransferStepProps> = ({
  withdrawal,
  networkLabel,
  onContinue,
  onBack,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  return (
    <Dialog fullWidth maxWidth="sm" {...dialogProps}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('manual-withdraw-submit')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>

      <DialogContent className="ss02">
        <Stack direction="column" divider={<Divider flexItem />} sx={{ gap: 3, py: 1 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem
                title={t('final-amount')}
                text={
                  <ShowCurrency
                    value={withdrawal?.final_amount}
                    currencyType={withdrawal?.currency_type}
                    stackProps={{ sx: { justifyContent: 'start' } }}
                    typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                  />
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem title={t('network')} text={networkLabel || '-'} />
            </Grid>
          </Grid>

          <Stack direction="column" sx={{ gap: 3, alignItems: 'center' }}>
            {/* The QR stays on white whatever the panel's theme is — scanners
                need the contrast the code was generated with. */}
            {withdrawal?.destination_address && (
              <Box sx={{ p: 2, bgcolor: 'common.white', borderRadius: 1, lineHeight: 0 }}>
                <QRCodeSVG value={withdrawal.destination_address} size={206} level="M" />
              </Box>
            )}

            <Stack
              direction="row"
              sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', width: '100%' }}
            >
              <VerticalItem
                title={t('destination-wallet')}
                text={
                  <CopyableText
                    text={withdrawal?.destination_address}
                    typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                    tooltip={false}
                  />
                }
              />
              <Copy size={20} />
            </Stack>

            {withdrawal?.destination_tag && (
              <Stack direction="row" sx={{ gap: 2, alignItems: 'center', width: '100%' }}>
                <Copy size={20} />
                <VerticalItem
                  title={t('destination-tag')}
                  text={
                    <CopyableText
                      text={withdrawal.destination_tag}
                      typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                    />
                  }
                />
              </Stack>
            )}
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'end' }}>
          <Button variant="outlined" color="inherit" onClick={onBack}>
            {t('back')}
          </Button>
          <Button variant="contained" onClick={onContinue}>
            {t('continue')}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
