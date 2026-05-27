import type { FC } from 'react';
import type { MappedInventoryDashboardRow } from 'src/domains/inventory/mappers/inventory-dashboard.mapper';

import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';

import {
  Box,
  Stack,
  Table,
  Paper,
  Alert,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  Accordion,
  Typography,
  AccordionDetails,
  AccordionSummary,
} from '@mui/material';

import { fDateTime } from 'src/utils/format-time';

import { useTranslate } from 'src/locales';
import { AccessForbidden } from 'src/pages/error/403';
import { useInventoryDashboard } from 'src/domains/inventory/hooks/useInventoryDashboard';
import {
  inventoryDeltaColor,
  formatInventoryPercent,
  formatInventoryBalance,
  compareInventoryRowsByState,
} from 'src/domains/inventory/utils';

import { Scrollbar } from 'src/components/scrollbar';
import { TableSkeleton } from 'src/components/table';

import { useRoles } from 'src/auth/context/use-roles';
import { hasOtcRead, hasOtcWrite } from 'src/auth/roles';

import { TopupModal } from './components/modals/topup-modal';
import { InventoryStateLabel } from './components/state-label';
import { DashboardRowActions } from './components/dashboard-actions';
import { CorrectionModal } from './components/modals/correction-modal';
import { WithdrawalModal } from './components/modals/withdrawal-modal';

interface ActionTarget {
  providerName: string;
  currencyType: string;
}

const groupByProvider = (rows: MappedInventoryDashboardRow[]) => {
  const groups = new Map<string, MappedInventoryDashboardRow[]>();
  rows.forEach((row) => {
    const list = groups.get(row.providerName) ?? [];
    list.push(row);
    groups.set(row.providerName, list);
  });
  groups.forEach((list) => list.sort(compareInventoryRowsByState));
  return Array.from(groups.entries());
};

const InventoryDashboardPage: FC = () => {
  const { t } = useTranslate('common');
  const { roles } = useRoles();

  const canRead = hasOtcRead(roles);
  const canWrite = hasOtcWrite(roles);

  const [topupTarget, setTopupTarget] = useState<ActionTarget | null>(null);
  const [withdrawalTarget, setWithdrawalTarget] = useState<ActionTarget | null>(null);
  const [correctionTarget, setCorrectionTarget] = useState<ActionTarget | null>(null);

  const isAnyModalOpen = Boolean(topupTarget || withdrawalTarget || correctionTarget);

  const { data, isFetching } = useInventoryDashboard({
    query: {
      refetchInterval: isAnyModalOpen ? false : 30_000,
      placeholderData: (previous) => previous,
    },
  });

  const rows = useMemo(() => data?.rows ?? [], [data]);
  const groups = useMemo(() => groupByProvider(rows), [rows]);

  const providerOptions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.providerName))),
    [rows]
  );
  const currencyOptions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.currencyType))),
    [rows]
  );

  if (!canRead) {
    return <AccessForbidden />;
  }

  return (
    <Paper sx={{ p: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
        <Typography variant="h5">{t('inventory.dashboard-title')}</Typography>
        <Stack direction="row" gap={2} alignItems="center">
          {isAnyModalOpen ? (
            <Typography variant="caption" color="warning.main">
              {t('inventory.auto-refresh-paused')}
            </Typography>
          ) : null}
          {data?.generatedAt ? (
            <Typography variant="caption" color="text.secondary">
              {t('inventory.last-refreshed')}: {fDateTime(data.generatedAt)}
            </Typography>
          ) : null}
        </Stack>
      </Stack>

      {isFetching && !data ? (
        <Scrollbar>
          <Table size="small">
            <TableBody>
              <TableSkeleton rowCount={8} cellCount={8} />
            </TableBody>
          </Table>
        </Scrollbar>
      ) : groups.length === 0 ? (
        <Alert severity="info">{t('inventory.no-configs')}</Alert>
      ) : (
        groups.map(([providerName, providerRows]) => (
          <Accordion key={providerName} defaultExpanded>
            <AccordionSummary expandIcon={<ChevronDown size={18} />}>
              <Typography variant="subtitle1">{providerName}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Scrollbar>
                <Table size="small" sx={{ minWidth: 900 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('inventory.currency')}</TableCell>
                      <TableCell>{t('inventory.current-balance')}</TableCell>
                      <TableCell>{t('inventory.desired-balance')}</TableCell>
                      <TableCell>{t('inventory.delta')}</TableCell>
                      <TableCell>{t('inventory.deviation-percent')}</TableCell>
                      <TableCell>{t('inventory.state')}</TableCell>
                      <TableCell align="center">{t('inventory.actions')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {providerRows.map((row) => (
                      <TableRow key={row.configId} hover>
                        <TableCell>
                          <Stack direction="row" gap={1} alignItems="center">
                            {row.currencyMeta?.logo_url ? (
                              <Box
                                component="img"
                                src={row.currencyMeta.logo_url}
                                sx={{ width: 24, height: 24, borderRadius: '50%' }}
                              />
                            ) : null}
                            <Typography variant="body2">
                              {row.currencyMeta?.persian_name ?? row.currencyType}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          {formatInventoryBalance(row.currentBalance, row.currencyMeta)}
                        </TableCell>
                        <TableCell>
                          {formatInventoryBalance(row.desiredBalance, row.currencyMeta)}
                        </TableCell>
                        <TableCell sx={{ color: inventoryDeltaColor(row.delta) }}>
                          {formatInventoryBalance(row.delta, row.currencyMeta)}
                        </TableCell>
                        <TableCell>{formatInventoryPercent(row.deviationPercent)}</TableCell>
                        <TableCell>
                          <InventoryStateLabel state={row.state} />
                        </TableCell>
                        <TableCell align="center">
                          <DashboardRowActions
                            row={row}
                            canWrite={canWrite}
                            onTopup={() =>
                              setTopupTarget({
                                providerName: row.providerName,
                                currencyType: row.currencyType,
                              })
                            }
                            onWithdrawal={() =>
                              setWithdrawalTarget({
                                providerName: row.providerName,
                                currencyType: row.currencyType,
                              })
                            }
                            onCorrection={() =>
                              setCorrectionTarget({
                                providerName: row.providerName,
                                currencyType: row.currencyType,
                              })
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Scrollbar>
            </AccordionDetails>
          </Accordion>
        ))
      )}

      <TopupModal
        open={Boolean(topupTarget)}
        onClose={() => setTopupTarget(null)}
        providerName={topupTarget?.providerName ?? null}
        currencyType={topupTarget?.currencyType ?? null}
        providerOptions={providerOptions}
        currencyOptions={currencyOptions}
      />
      <WithdrawalModal
        open={Boolean(withdrawalTarget)}
        onClose={() => setWithdrawalTarget(null)}
        providerName={withdrawalTarget?.providerName ?? null}
        currencyType={withdrawalTarget?.currencyType ?? null}
        providerOptions={providerOptions}
        currencyOptions={currencyOptions}
      />
      <CorrectionModal
        open={Boolean(correctionTarget)}
        onClose={() => setCorrectionTarget(null)}
        providerName={correctionTarget?.providerName ?? null}
        currencyType={correctionTarget?.currencyType ?? null}
        providerOptions={providerOptions}
        currencyOptions={currencyOptions}
      />
    </Paper>
  );
};

export default InventoryDashboardPage;
