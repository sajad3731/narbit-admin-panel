import type { DialogProps } from '@mui/material';
import type { FC } from 'react';

import { ArrowLeft, XCircle } from 'lucide-react';

import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';

import { ShowCurrency } from 'src/components/show-currency';
import { useOtcTrade } from 'src/domains/otc/hooks/useOtcTrade';
import { useTranslate } from 'src/locales';
import { fThousandSeparator } from 'src/utils/format-number';
import { toJalali } from 'src/utils/format-time';

interface TradeDetailsModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

export const TradeDetailsModal: FC<TradeDetailsModalProps> = ({ id, ...props }) => {
  const { t } = useTranslate('common');

  const { data, isFetching } = useOtcTrade(id);

  console.log('data: ', data);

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
      <DialogContent>
        <Stack direction="row" alignItems="center" columnGap={1} position="relative">
          <Stack
            direction="column"
            alignItems="center"
            justifyContent="center"
            flexGrow={1}
            p={2}
            rowGap={1}
            borderRadius={2}
            bgcolor="background.default"
          >
            <Box
              component="img"
              src={data?.base_currency_meta?.logo_url}
              sx={{ width: 24, height: 24 }}
            />
            <ShowCurrency
              currencyType={data?.base_currency_meta?.persian_name}
              value={data?.base_currency}
            />
            <Typography variant="caption">{t('payment')}</Typography>
          </Stack>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="center"
            borderRadius="50%"
            width={32}
            height={32}
            sx={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%,-50%)',
              zIndex: 100,
            }}
            bgcolor="background.neutral"
          >
            <ArrowLeft size={15} />
          </Stack>
          <Stack
            direction="column"
            alignItems="center"
            justifyContent="center"
            flexGrow={1}
            p={2}
            rowGap={1}
            borderRadius={2}
            bgcolor="background.default"
          >
            <Box
              component="img"
              src={data?.quote_currency_meta?.logo_url}
              sx={{ width: 24, height: 24 }}
            />
            <ShowCurrency
              currencyType={data?.quote_currency_meta?.persian_name}
              value={data?.quote_currency}
            />
            <Typography variant="caption">{t('receive')}</Typography>
          </Stack>
        </Stack>
        <Stack direction="column" divider={<Divider />} mt={2} rowGap={1}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('payment-currency')}</Typography>
            <Typography variant="caption">{data?.paymentCurrency}</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('payment-amount')}</Typography>
            <Typography variant="caption">{fThousandSeparator(data?.paymentAmount)}</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('unit-price')}</Typography>
            <Typography variant="caption">{data?.unitPrice}</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('transaction-type')}</Typography>
            <Typography variant="caption">
              {t(`transaction-types.${data?.transactionType}`)}
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('date')}</Typography>
            <Typography variant="caption">{toJalali(data?.date)}</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('fee')}</Typography>
            <Typography variant="caption">{data?.fee_amount}</Typography>
          </Stack>
        </Stack>
        <br />
      </DialogContent>
    </Dialog>
  );
};
