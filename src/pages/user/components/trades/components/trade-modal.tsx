import type { DialogProps } from '@mui/material';
import type { FC } from 'react';

import { ArrowLeft, XCircle } from 'lucide-react';

import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';

import { LoadingSection } from 'src/components/loading-section';
import { ShowCurrency } from 'src/components/show-currency';
import { useOtcTrade } from 'src/domains/otc/hooks/useOtcTrade';
import { useTranslate } from 'src/locales';
import { toJalali } from 'src/utils/date';

interface TradeDetailsModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

export const TradeDetailsModal: FC<TradeDetailsModalProps> = ({ id, ...props }) => {
  const { t } = useTranslate('common');

  const { data, isFetching } = useOtcTrade(id);

  return (
    <Dialog {...props}>
      <DialogTitle sx={{ m: 0 }} fontSize="20px !important">
        {t('buy-', { currency: 'تتر' })}
        <IconButton
          aria-label="close"
          onClick={(e) => {
            if (!props.onClose) return;
            props.onClose(e, 'escapeKeyDown');
          }}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <XCircle />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ py: 3, px: { xs: 1, sm: 2, md: 3 } }} className="ss02">
        <LoadingSection show={isFetching} />
        <Grid container position="relative" spacing={1}>
          <Grid size={6} borderRadius={2} bgcolor="background.default">
            <Stack
              direction="column"
              alignItems="center"
              justifyContent="center"
              spacing={{ xs: 0.5, sm: 1, md: 1.5 }}
              px={1}
              py={{ xs: 1, sm: 2 }}
            >
              <Box
                component="img"
                src={data?.base_currency_meta?.logo_url}
                sx={{
                  width: 32,
                  height: 32,
                }}
              />
              <ShowCurrency
                currencyType={data?.base_currency_meta?.persian_name}
                value={data?.paymentAmount}
              />
              <Typography variant="caption">{t('payment')}</Typography>
            </Stack>
          </Grid>
          <Stack
            position="absolute"
            direction="row"
            alignItems="center"
            justifyContent="center"
            borderRadius="50%"
            width={32}
            height={32}
            sx={{
              left: '50%',
              top: '50%',
              transform: 'translate(-50%,-50%)',
              zIndex: 2,
            }}
            bgcolor="background.neutral"
          >
            <ArrowLeft size={15} />
          </Stack>
          <Grid size={6} borderRadius={2} bgcolor="background.default">
            <Stack
              direction="column"
              alignItems="center"
              justifyContent="center"
              spacing={{ xs: 0.5, sm: 1, md: 1.5 }}
              px={1}
              py={{ xs: 1, sm: 2 }}
            >
              <Box
                component="img"
                src={data?.quote_currency_meta?.logo_url}
                sx={{ width: 32, height: 32 }}
              />
              <ShowCurrency
                currencyType={data?.quote_currency_meta?.persian_name}
                value={data?.receivedAmount}
              />
              <Typography variant="caption">{t('receive')}</Typography>
            </Stack>
          </Grid>
        </Grid>
        <Stack direction="column" divider={<Divider />} mt={2} px={2} rowGap={1}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption" color="text.secondary" fontWeight="500">
              {t('payment-currency')}
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight="500">
              {data?.paymentCurrency} {data?.paymentCode}
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption" color="text.secondary" fontWeight="500">
              {t('received-currency')}
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight="500">
              {data?.receivedCurrency} {data?.receivedCode}
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography color="text.secondary" fontWeight="500" variant="caption">
              {t('unit-price')}
            </Typography>
            <ShowCurrency
              value={data?.unitPrice}
              typographyProps={{
                color: 'text.secondary',
                fontWeight: '500',
                fontSize: 12,
              }}
              currencyType={
                !data?.isQuoteRial ? data?.quote_currency_meta?.persian_name : undefined
              }
            />
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption" color="text.secondary" fontWeight="500">
              {t('transaction-type')}
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight="500">
              {t(`transaction-types.${data?.transactionType}`)}
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption" color="text.secondary" fontWeight="500">
              {t('date')}
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight="500">
              {toJalali(data?.date)}
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption" color="text.secondary" fontWeight="500">
              {t('fee')}
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight="500">
              {data?.fee_amount || 0}
            </Typography>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};
