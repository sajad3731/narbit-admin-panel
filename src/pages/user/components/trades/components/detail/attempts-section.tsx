import type { FC } from 'react';
import type { MappedOtcAttempt } from '@/domains/otc/mappers/otc-trade-detail.mapper';

import { Table, Stack, TableRow, TableBody, TableCell, TableHead, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { ShowCurrency } from '@/components/show-currency';
import { Scrollbar } from '@/components/scrollbar';

import { TChip } from '@/components/translated-chip';
import { AttemptStatusChipMapper } from '@/constants/chips';
import { CopyableText } from '@/components/copyable-text';

interface AttemptsSectionProps {
  attempts: MappedOtcAttempt[];
  /** Quote currency, used to convert/label the price & provider-fee columns (rial → Toman). */
  quoteCurrency: string;
  /** Base currency, used to convert/label the requested & filled columns (rial → Toman). */
  baseCurrency: string;
}

export const AttemptsSection: FC<AttemptsSectionProps> = ({
  attempts,
  quoteCurrency,
  baseCurrency,
}) => {
  const { t } = useTranslate('common');

  // Parents have no attempts of their own; render nothing.
  if (attempts.length === 0) return null;

  return (
    <Stack
      direction="column"
      sx={{
        rowGap: 1,
      }}
    >
      <Typography variant="subtitle2">{t('otc-attempts')}</Typography>
      <Scrollbar>
        <Table size="small" sx={{ minWidth: 720 }}>
          <TableHead>
            <TableRow>
              <TableCell>{t('otc-attempt-number')}</TableCell>
              <TableCell>{t('provider')}</TableCell>
              <TableCell>{t('status')}</TableCell>
              <TableCell align="right">{t('otc-requested')}</TableCell>
              <TableCell align="right">{t('otc-filled')}</TableCell>
              <TableCell align="right">{t('otc-executed-price')}</TableCell>
              <TableCell align="right">{t('otc-provider-fee')}</TableCell>
              <TableCell>{t('date')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {attempts.map((attempt) => (
              <TableRow key={attempt.id} hover>
                <TableCell>{attempt.attemptNumber}</TableCell>
                <TableCell>
                  <CopyableText text={attempt.providerUuid} />
                </TableCell>
                <TableCell>
                  <TChip size="small" {...AttemptStatusChipMapper[attempt.status]} />
                </TableCell>
                <TableCell align="right" dir="ltr">
                  <ShowCurrency
                    value={attempt.requestedAmount}
                    currencyType={baseCurrency}
                    stackProps={{ sx: { justifyContent: 'flex-end' } }}
                  />
                </TableCell>
                <TableCell align="right" dir="ltr">
                  <ShowCurrency
                    value={attempt.filledAmount}
                    currencyType={baseCurrency}
                    stackProps={{ sx: { justifyContent: 'flex-end' } }}
                  />
                </TableCell>
                <TableCell align="right" dir="ltr">
                  <ShowCurrency
                    value={attempt.executedPrice}
                    currencyType={quoteCurrency}
                    stackProps={{ sx: { justifyContent: 'flex-end' } }}
                  />
                </TableCell>
                <TableCell align="right" dir="ltr">
                  <ShowCurrency
                    value={attempt.providerFeeAmount}
                    currencyType={quoteCurrency}
                    stackProps={{ sx: { justifyContent: 'flex-end' } }}
                  />
                </TableCell>
                <TableCell dir="ltr">{toJalali(attempt.createdAt, 'YYYY/MM/DD HH:mm')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Scrollbar>
    </Stack>
  );
};
