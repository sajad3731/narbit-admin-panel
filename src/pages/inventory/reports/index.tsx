import type { FC } from 'react';

import dayjs from 'dayjs';
import { useMemo, useState } from 'react';

import {
  Box,
  Tab,
  Tabs,
  Stack,
  Table,
  Alert,
  Paper,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  TextField,
  Typography,
  CircularProgress,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { AccessForbidden } from 'src/pages/error/403';
import { signedAmountSxColor } from 'src/utils/amount-color';
import { fThousandSeparator } from 'src/utils/number';
import { useInventoryDigest } from 'src/domains/inventory/hooks/useInventoryDigest';
import { useInventoryPnlReport } from 'src/domains/inventory/hooks/useInventoryPnlReport';

import { Scrollbar } from 'src/components/scrollbar';

import { hasOtcRead } from 'src/auth/roles';
import { useRoles } from 'src/auth/context/use-roles';

import { CsvDownloadButton } from './components/csv-download-button';

const dayMs = 24 * 60 * 60 * 1000;

const todayIso = () => new Date().toISOString();
const daysAgoIso = (days: number) => new Date(Date.now() - days * dayMs).toISOString();

const toLocalInputValue = (iso: string): string => {
  const d = dayjs(iso);
  return d.isValid() ? d.format('YYYY-MM-DDTHH:mm') : '';
};

const fromLocalInputValue = (value: string): string => {
  const d = dayjs(value);
  return d.isValid() ? d.toISOString() : value;
};

const InventoryReportsPage: FC = () => {
  const { t } = useTranslate('common');
  const { roles } = useRoles();
  const canRead = hasOtcRead(roles);

  const [tab, setTab] = useState<'digest' | 'pnl'>('digest');

  const [digestFrom, setDigestFrom] = useState(daysAgoIso(7));
  const [digestTo, setDigestTo] = useState(todayIso());
  const [pnlFrom, setPnlFrom] = useState(daysAgoIso(30));
  const [pnlTo, setPnlTo] = useState(todayIso());

  const { data: digest, isFetching: digestLoading } = useInventoryDigest({
    from: digestFrom,
    to: digestTo,
  });
  const { data: pnl, isFetching: pnlLoading } = useInventoryPnlReport({
    from: pnlFrom,
    to: pnlTo,
  });

  const sortedPnlRows = useMemo(() => {
    const rows = pnl?.rows ?? [];
    return [...rows].sort((a, b) => {
      const av = a.totalVariance ? Math.abs(Number(a.totalVariance)) : 0;
      const bv = b.totalVariance ? Math.abs(Number(b.totalVariance)) : 0;
      return bv - av;
    });
  }, [pnl]);

  if (!canRead) {
    return <AccessForbidden />;
  }

  const digestCsvRows = (digest?.rows ?? []).map((row) => [
    row.providerName,
    row.currencyType,
    String(row.movementCount),
    row.netSignedAmount,
    String(row.tradeFillCount),
    String(row.rebalanceTopupCount),
    String(row.rebalanceWithdrawalCount),
    String(row.correctionCount),
  ]);

  const pnlCsvRows = sortedPnlRows.map((row) => [
    row.providerName,
    row.currencyType,
    row.tradeFillVolume,
    row.bookedAvgUnitPrice ?? '',
    row.rebalanceVolume,
    row.realizedAvgUnitPrice ?? '',
    row.variancePerUnit ?? '',
    row.totalVariance ?? '',
  ]);

  return (
    <Paper sx={{ p: 2 }}>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
        }}
      >
        <Typography variant="h5">{t('inventory.reports-title')}</Typography>
      </Stack>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab value="digest" label={t('inventory.tabs.digest')} />
        <Tab value="pnl" label={t('inventory.tabs.pnl')} />
      </Tabs>
      {tab === 'digest' ? (
        <Box>
          <Stack
            direction="row"
            sx={{
              gap: 2,
              alignItems: 'center',
              mb: 2,
              flexWrap: 'wrap',
            }}
          >
            <TextField
              type="datetime-local"
              size="small"
              label={t('inventory.from')}
              value={toLocalInputValue(digestFrom)}
              onChange={(e) => setDigestFrom(fromLocalInputValue(e.target.value))}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              type="datetime-local"
              size="small"
              label={t('inventory.to')}
              value={toLocalInputValue(digestTo)}
              onChange={(e) => setDigestTo(fromLocalInputValue(e.target.value))}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Box
              sx={{
                ml: 'auto',
              }}
            >
              <CsvDownloadButton
                filename={`inventory-digest-${digestFrom.slice(0, 10)}-${digestTo.slice(0, 10)}.csv`}
                headers={[
                  t('inventory.provider'),
                  t('inventory.currency'),
                  t('inventory.digest.movement-count'),
                  t('inventory.digest.net-signed-amount'),
                  t('inventory.digest.trade-fill-count'),
                  t('inventory.digest.rebalance-topup-count'),
                  t('inventory.digest.rebalance-withdrawal-count'),
                  t('inventory.digest.correction-count'),
                ]}
                rows={digestCsvRows}
              />
            </Box>
          </Stack>

          <Scrollbar>
            {digestLoading ? (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  py: 4,
                }}
              >
                <CircularProgress />
              </Box>
            ) : (
              <Table size="small" sx={{ minWidth: 900 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t('inventory.provider')}</TableCell>
                    <TableCell>{t('inventory.currency')}</TableCell>
                    <TableCell align="right">{t('inventory.digest.movement-count')}</TableCell>
                    <TableCell align="right">{t('inventory.digest.net-signed-amount')}</TableCell>
                    <TableCell align="right">{t('inventory.digest.trade-fill-count')}</TableCell>
                    <TableCell align="right">
                      {t('inventory.digest.rebalance-topup-count')}
                    </TableCell>
                    <TableCell align="right">
                      {t('inventory.digest.rebalance-withdrawal-count')}
                    </TableCell>
                    <TableCell align="right">{t('inventory.digest.correction-count')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(digest?.rows ?? []).map((row) => (
                    <TableRow key={`${row.providerName}-${row.currencyType}`} hover>
                      <TableCell>{row.providerName}</TableCell>
                      <TableCell>{row.currencyType}</TableCell>
                      <TableCell align="right">{row.movementCount}</TableCell>
                      <TableCell
                        align="right"
                        sx={{ color: signedAmountSxColor(row.netSignedAmount) }}
                      >
                        {fThousandSeparator(row.netSignedAmount) ?? '—'}
                      </TableCell>
                      <TableCell align="right">{row.tradeFillCount}</TableCell>
                      <TableCell align="right">{row.rebalanceTopupCount}</TableCell>
                      <TableCell align="right">{row.rebalanceWithdrawalCount}</TableCell>
                      <TableCell align="right">{row.correctionCount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Scrollbar>
        </Box>
      ) : (
        <Box>
          <Stack
            direction="row"
            sx={{
              gap: 2,
              alignItems: 'center',
              mb: 2,
              flexWrap: 'wrap',
            }}
          >
            <TextField
              type="datetime-local"
              size="small"
              label={t('inventory.from')}
              value={toLocalInputValue(pnlFrom)}
              onChange={(e) => setPnlFrom(fromLocalInputValue(e.target.value))}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              type="datetime-local"
              size="small"
              label={t('inventory.to')}
              value={toLocalInputValue(pnlTo)}
              onChange={(e) => setPnlTo(fromLocalInputValue(e.target.value))}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Box
              sx={{
                ml: 'auto',
              }}
            >
              <CsvDownloadButton
                filename={`inventory-variance-${pnlFrom.slice(0, 10)}-${pnlTo.slice(0, 10)}.csv`}
                headers={[
                  t('inventory.provider'),
                  t('inventory.currency'),
                  t('inventory.pnl.trade-fill-volume'),
                  t('inventory.pnl.booked-avg-unit-price'),
                  t('inventory.pnl.rebalance-volume'),
                  t('inventory.pnl.realized-avg-unit-price'),
                  t('inventory.pnl.variance-per-unit'),
                  t('inventory.pnl.total-variance'),
                ]}
                rows={pnlCsvRows}
              />
            </Box>
          </Stack>

          <Alert severity="info" sx={{ mb: 2 }}>
            {t('inventory.pnl.banner')}
          </Alert>

          <Scrollbar>
            {pnlLoading ? (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  py: 4,
                }}
              >
                <CircularProgress />
              </Box>
            ) : (
              <Table size="small" sx={{ minWidth: 1000 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t('inventory.provider')}</TableCell>
                    <TableCell>{t('inventory.currency')}</TableCell>
                    <TableCell align="right">{t('inventory.pnl.trade-fill-volume')}</TableCell>
                    <TableCell align="right">{t('inventory.pnl.booked-avg-unit-price')}</TableCell>
                    <TableCell align="right">{t('inventory.pnl.rebalance-volume')}</TableCell>
                    <TableCell align="right">
                      {t('inventory.pnl.realized-avg-unit-price')}
                    </TableCell>
                    <TableCell align="right">{t('inventory.pnl.variance-per-unit')}</TableCell>
                    <TableCell align="right">{t('inventory.pnl.total-variance')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sortedPnlRows.map((row) => (
                    <TableRow key={`${row.providerName}-${row.currencyType}`} hover>
                      <TableCell>{row.providerName}</TableCell>
                      <TableCell>{row.currencyType}</TableCell>
                      <TableCell align="right">
                        {fThousandSeparator(row.tradeFillVolume) ?? '—'}
                      </TableCell>
                      <TableCell align="right">
                        {fThousandSeparator(row.bookedAvgUnitPrice) ?? '—'}
                      </TableCell>
                      <TableCell align="right">
                        {fThousandSeparator(row.rebalanceVolume) ?? '—'}
                      </TableCell>
                      <TableCell align="right">
                        {fThousandSeparator(row.realizedAvgUnitPrice) ?? '—'}
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ color: signedAmountSxColor(row.variancePerUnit) }}
                      >
                        {fThousandSeparator(row.variancePerUnit) ?? '—'}
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ color: signedAmountSxColor(row.totalVariance) }}
                      >
                        {fThousandSeparator(row.totalVariance) ?? '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Scrollbar>
        </Box>
      )}
    </Paper>
  );
};

export default InventoryReportsPage;
