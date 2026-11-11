import type { FC, ReactNode } from 'react';

import { BarChart3, Table2 } from 'lucide-react';

import { Box, Card, CardHeader, ToggleButton, ToggleButtonGroup, Tooltip } from '@mui/material';

import { useTranslate } from '@/locales';

import { staleBodySx, TableFetchingBar } from '../../components/table-fetching';

// ----------------------------------------------------------------------

export type ReportView = 'chart' | 'table';

interface ReportCardProps {
  title: string;
  subheader?: ReactNode;
  view: ReportView;
  onViewChange: (view: ReportView) => void;
  /** Refetching with the previous figures on screen. */
  fetching: boolean;
  stale: boolean;
  children: ReactNode;
}

/**
 * One report: a chart for the shape, and the same figures as a table for exact
 * reading and for anyone the chart doesn't serve. Tooltips never gate a value.
 */
export const ReportCard: FC<ReportCardProps> = ({
  title,
  subheader,
  view,
  onViewChange,
  fetching,
  stale,
  children,
}) => {
  const { t } = useTranslate('common');

  return (
    <Card aria-busy={fetching}>
      <CardHeader
        title={title}
        subheader={subheader}
        slotProps={{
          title: { variant: 'h6', component: 'h2', sx: { textWrap: 'balance' } },
        }}
        action={
          <ToggleButtonGroup
            size="small"
            exclusive
            value={view}
            aria-label={t('gift-card.reports.view')}
            onChange={(_, next: ReportView | null) => next && onViewChange(next)}
          >
            <Tooltip title={t('gift-card.reports.show-chart')}>
              <ToggleButton value="chart" aria-label={t('gift-card.reports.show-chart')}>
                <BarChart3 size={18} aria-hidden />
              </ToggleButton>
            </Tooltip>
            <Tooltip title={t('gift-card.reports.show-table')}>
              <ToggleButton value="table" aria-label={t('gift-card.reports.show-table')}>
                <Table2 size={18} aria-hidden />
              </ToggleButton>
            </Tooltip>
          </ToggleButtonGroup>
        }
        sx={{ pb: 2 }}
      />
      <TableFetchingBar active={fetching} />
      <Box sx={staleBodySx(stale)}>{children}</Box>
    </Card>
  );
};
