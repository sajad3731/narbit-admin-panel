import type { FC } from 'react';
import type { LabelColor } from '@/components/label';

import { useState } from 'react';

import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';

import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { fToNow, toJalali } from '@/utils/date';

import { useInventoryAlerts } from '@/domains/inventory/hooks/useInventoryAlerts';
import { useTranslate } from '@/locales';
import { AccessForbidden } from '@/pages/error/403';

import { Label } from '@/components/label';
import { Scrollbar } from '@/components/scrollbar';

import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';
import { InventoryStateChipMapper } from '@/constants/chips';

const InventoryAlertsPage: FC = () => {
  const { t } = useTranslate('common');
  const { can } = useRoles();
  // Gated on this page's own endpoint, not on holding any OTC role: the
  // domain composite let a role that cannot call this endpoint open the page
  // and meet a 403 from the API instead of the forbidden screen.
  const canRead = can(PERM.otcGetInventoryAlerts);
  const { push } = useRouter();
  const [limit, setLimit] = useState<number>(100);

  const { data, isFetching } = useInventoryAlerts(
    { limit },
    {
      query: { refetchInterval: 60_000 },
    }
  );

  const rows = data ?? [];

  if (!canRead) {
    return <AccessForbidden />;
  }

  const investigate = (providerName: string, currencyType: string) => {
    const to = new Date();
    const from = new Date(to.getTime() - 24 * 60 * 60 * 1000);
    const sp = new URLSearchParams();
    sp.set('providerName', providerName);
    sp.set('currencyType', currencyType);
    sp.set('from', from.toISOString());
    sp.set('to', to.toISOString());
    push(`${paths.financial.inventory.movements}?${sp.toString()}`);
  };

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
        <Typography variant="h5">{t('inventory.alerts-title')}</Typography>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel id="alerts-limit-label">{t('inventory.limit')}</InputLabel>
          <Select
            labelId="alerts-limit-label"
            value={limit}
            label={t('inventory.limit')}
            onChange={(e) => setLimit(Number(e.target.value))}
          >
            <MenuItem value={50}>50</MenuItem>
            <MenuItem value={100}>100</MenuItem>
            <MenuItem value={200}>200</MenuItem>
            <MenuItem value={500}>500</MenuItem>
          </Select>
        </FormControl>
      </Stack>
      <Scrollbar>
        <Table size="small" sx={{ minWidth: 900 }}>
          <TableHead>
            <TableRow>
              <TableCell>{t('inventory.timestamp')}</TableCell>
              <TableCell>{t('inventory.provider')}</TableCell>
              <TableCell>{t('inventory.currency')}</TableCell>
              <TableCell>{t('inventory.state')}</TableCell>
              <TableCell>{t('inventory.current-balance')}</TableCell>
              <TableCell>{t('inventory.desired-balance')}</TableCell>
              <TableCell>{t('inventory.deviation-percent')}</TableCell>
              <TableCell align="center">{t('inventory.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, idx) => (
              <TableRow
                key={`${row.timestamp}-${row.providerName}-${row.currencyType}-${idx}`}
                hover
              >
                <TableCell>
                  <Tooltip title={toJalali(row.timestamp, 'YYYY/MM/DD HH:mm') ?? ''}>
                    <Box component="span">{fToNow(row.timestamp)}</Box>
                  </Tooltip>
                </TableCell>
                <TableCell>{row.providerName}</TableCell>
                <TableCell>{row.currencyType}</TableCell>
                <TableCell>
                  <Label
                    color={InventoryStateChipMapper[row.state].color as LabelColor}
                    variant={row.state === 'NEGATIVE' ? 'filled' : 'soft'}
                  >
                    {t(InventoryStateChipMapper[row.state].label as string)}
                  </Label>
                </TableCell>
                <TableCell>{row.currentBalance}</TableCell>
                <TableCell>{row.desiredBalance}</TableCell>
                <TableCell>{row.deviationPercent ?? '—'}</TableCell>
                <TableCell align="center">
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => investigate(row.providerName, row.currencyType)}
                  >
                    {t('inventory.investigate')}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {!isFetching && rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.secondary',
                      py: 2,
                    }}
                  >
                    {t('inventory.no-alerts')}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Scrollbar>
    </Paper>
  );
};

export default InventoryAlertsPage;
