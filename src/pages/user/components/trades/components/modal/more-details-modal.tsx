import type { FC } from 'react';

import { useState } from 'react';
import { XCircle } from 'lucide-react';

import {
  Box,
  Stack,
  Alert,
  Button,
  Dialog,
  Divider,
  Skeleton,
  IconButton,
  Typography,
  DialogTitle,
  DialogContent,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { useOtcTradeDetail } from '@/domains/otc/hooks/useOtcTradeDetail';

import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';

import { ChildLeg } from '../detail/child-leg';
import { marketLabel } from '../detail/detail-shared';
import { SummarySection } from '../detail/summary-section';
import { AttemptsSection } from '../detail/attempts-section';
import { SettlementSection } from '../detail/settlement-section';
import { CompleteTradeForm } from '../detail/complete-trade-form';

// ----------------------------------------------------------------------

interface TradeDetailsModalProps {
  open: boolean;
  otcTradeUuid: string | null;
  onClose: () => void;
  /** Re-open the modal with another trade (used for parent-trade navigation). */
  onOpenTrade?: (uuid: string) => void;
}

const getErrorMessage = (error: unknown): string => {
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  ) {
    return (error as { message: string }).message;
  }
  return '';
};

export const TradeDetailsModal: FC<TradeDetailsModalProps> = ({
  open,
  otcTradeUuid,
  onClose,
  onOpenTrade,
}) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  const [completeFormOpen, setCompleteFormOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useOtcTradeDetail(otcTradeUuid, {
    query: { enabled: !!otcTradeUuid },
  });

  const title = data
    ? marketLabel(
        data.baseCurrency,
        data.quoteCurrency,
        data.baseCurrencyMeta,
        data.quoteCurrencyMeta
      )
    : t('details');

  const showCompleteAction =
    data?.status === 'AWAITING_FULFILLMENT' &&
    can(PERM.completeOtcTradeApiV1AdminOtcTradesOtcTradeUuidCompletePost);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ m: 0, pr: 6 }}>
        {title}
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8, color: (theme) => theme.palette.grey[500] }}
        >
          <XCircle />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {isLoading ? (
          <Stack
            sx={{
              rowGap: 1,
            }}
          >
            {Array.from({ length: 8 }).map((_, idx) => (
              <Skeleton key={idx} variant="rounded" height={28} />
            ))}
          </Stack>
        ) : isError ? (
          <Alert severity="error">{getErrorMessage(error) || t('otc-load-error')}</Alert>
        ) : data ? (
          <Stack
            direction="column"
            divider={<Divider />}
            sx={{
              rowGap: 2.5,
              py: 1,
            }}
          >
            {/* Section A */}
            <SummarySection trade={data} onOpenTrade={onOpenTrade} />

            {/* Section B */}
            <SettlementSection trade={data} />

            {/* Section C */}
            <AttemptsSection
              attempts={data.attempts}
              quoteCurrency={data.quoteCurrency}
              baseCurrency={data.baseCurrency}
            />

            {/* Section D */}
            {data.displayedChildren.length > 0 ? (
              <Stack
                direction="column"
                sx={{
                  rowGap: 1,
                }}
              >
                <Typography variant="subtitle2">{t('otc-children-legs')}</Typography>
                <Stack
                  direction={{ xs: 'column', md: 'row' }}
                  sx={{
                    gap: 1.5,
                    alignItems: 'flex-start',
                  }}
                >
                  {data.displayedChildren.map((child) => (
                    <ChildLeg key={child.id} child={child} />
                  ))}
                </Stack>
              </Stack>
            ) : null}

            {/* Manual completion (write-role, AWAITING_FULFILLMENT only) */}
            {showCompleteAction ? (
              <Box>
                {completeFormOpen ? (
                  <CompleteTradeForm
                    otcTradeUuid={data.id}
                    onCompleted={() => {
                      setCompleteFormOpen(false);
                      refetch();
                    }}
                  />
                ) : (
                  <Button
                    variant="contained"
                    color="warning"
                    onClick={() => setCompleteFormOpen(true)}
                  >
                    {t('otc-complete-title')}
                  </Button>
                )}
              </Box>
            ) : null}
          </Stack>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};
