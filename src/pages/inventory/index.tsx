import type { FC } from 'react';
import type { MappedInventoryDashboardRow } from 'src/domains/inventory/mappers/inventory-dashboard.mapper';

import { ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';

import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import { toJalali } from 'src/utils/date';

import { useInventoryDashboard } from 'src/domains/inventory/hooks/useInventoryDashboard';
import { useTranslate } from 'src/locales';
import { AccessForbidden } from 'src/pages/error/403';

import { Scrollbar } from 'src/components/scrollbar';
import { ShowWithLogo } from 'src/components/show-with-logo';
import { TableSkeleton } from 'src/components/table';

import { useRoles } from 'src/auth/context/use-roles';
import { hasOtcRead, hasOtcWrite } from 'src/auth/roles';

import type { CurrencyType } from 'src/api/generated/api';
import { ShowCurrency } from 'src/components/show-currency';
import { TChip } from 'src/components/translated-chip';
import { InventoryStateChipMapper } from 'src/constants/chips';
import type { InventoryState } from 'src/types/inventory-movement.types';
import { INVENTORY_STATE_PRIORITY } from 'src/types/inventory-movement.types';
import { signedAmountSxColor } from 'src/utils/amount-color';
import { fPercent } from 'src/utils/format-number';
import { DashboardRowActions } from './components/dashboard-actions';
import { CorrectionModal } from './components/modals/correction-modal';
import { TopupModal } from './components/modals/topup-modal';
import { WithdrawalModal } from './components/modals/withdrawal-modal';

export const compareInventoryRowsByState = <
  T extends { state: InventoryState; deviationPercent: string | null },
>(
  a: T,
  b: T
): number => {
  const stateDiff = INVENTORY_STATE_PRIORITY[a.state] - INVENTORY_STATE_PRIORITY[b.state];
  if (stateDiff !== 0) return stateDiff;
  const aDev = a.deviationPercent ? Number(a.deviationPercent) : -Infinity;
  const bDev = b.deviationPercent ? Number(b.deviationPercent) : -Infinity;
  return bDev - aDev;
};

interface ActionTarget {
  providerName: string;
  currencyType: CurrencyType;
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
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
        }}
      >
        <Typography variant="h5">{t('inventory.dashboard-title')}</Typography>
        <Stack
          direction="row"
          sx={{
            gap: 2,
            alignItems: 'center',
          }}
        >
          {isAnyModalOpen ? (
            <Typography
              variant="caption"
              sx={{
                color: 'warning.main',
              }}
            >
              {t('inventory.auto-refresh-paused')}
            </Typography>
          ) : null}
          {data?.generatedAt ? (
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
              }}
            >
              {t('inventory.last-refreshed')}: {toJalali(data.generatedAt, 'YYYY/MM/DD HH:mm')}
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
                      <TableCell align="center">{t('inventory.currency')}</TableCell>
                      <TableCell align="center">{t('inventory.current-balance')}</TableCell>
                      <TableCell align="center">{t('inventory.desired-balance')}</TableCell>
                      <TableCell align="center">{t('inventory.delta')}</TableCell>
                      <TableCell align="center">{t('inventory.deviation-percent')}</TableCell>
                      <TableCell align="center">{t('inventory.state')}</TableCell>
                      <TableCell align="center">{t('inventory.actions')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {providerRows.map((row) => (
                      <TableRow key={row.configId} hover>
                        <TableCell>
                          <ShowWithLogo
                            url={row.currencyMeta?.logo_url}
                            name={row.currencyMeta?.persian_name}
                            code={row.currencyType}
                          />
                        </TableCell>
                        <TableCell>
                          <ShowCurrency
                            value={row.currentBalance}
                            currencyType={row.currencyMeta?.persian_name}
                          />
                        </TableCell>
                        <TableCell>
                          <ShowCurrency
                            value={row.desiredBalance}
                            currencyType={row.currencyMeta?.persian_name}
                          />
                        </TableCell>
                        <TableCell sx={{ color: signedAmountSxColor(row.delta) }}>
                          <ShowCurrency
                            value={row.delta}
                            currencyType={row.currencyMeta?.persian_name}
                          />
                        </TableCell>
                        <TableCell align="center">
                          {fPercent(row.deviationPercent, {
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell align="center">
                          <TChip {...InventoryStateChipMapper[row.state]} />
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
