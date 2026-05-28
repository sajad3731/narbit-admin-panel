import type { FC } from 'react';
import type { MappedOtcAttempt } from 'src/domains/otc/mappers/otc-trade-detail.mapper';

import { Table, Stack, TableRow, TableBody, TableCell, TableHead, Typography } from '@mui/material';

import { toJalali } from 'src/utils/format-time';

import { useTranslate } from 'src/locales';

import { Scrollbar } from 'src/components/scrollbar';

import { fmtAmount, UuidShort, AttemptStatusChip } from './detail-shared';

interface AttemptsSectionProps {
  attempts: MappedOtcAttempt[];
}

export const AttemptsSection: FC<AttemptsSectionProps> = ({ attempts }) => {
  const { t } = useTranslate('common');

  // Parents have no attempts of their own; render nothing.
  if (attempts.length === 0) return null;

  return (
    <Stack direction="column" rowGap={1}>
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
                  <UuidShort uuid={attempt.providerUuid} />
                </TableCell>
                <TableCell>
                  <AttemptStatusChip status={attempt.status} />
                </TableCell>
                <TableCell align="right" dir="ltr">
                  {fmtAmount(attempt.requestedAmount)}
                </TableCell>
                <TableCell align="right" dir="ltr">
                  {fmtAmount(attempt.filledAmount)}
                </TableCell>
                <TableCell align="right" dir="ltr">
                  {fmtAmount(attempt.executedPrice)}
                </TableCell>
                <TableCell align="right" dir="ltr">
                  {fmtAmount(attempt.providerFeeAmount)}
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
