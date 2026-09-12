import type {
  KycAssessTarget,
  MappedSearchKyc,
} from '@/domains/verification/kyc/mappers/search-kyc.mapper';
import type { DialogProps } from '@/components/dialog';
import type { FC } from 'react';

import { CheckCircle2, XCircle } from 'lucide-react';

import { Button, DialogActions, DialogContent, DialogTitle, Grid, useTheme } from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { KycRequestSummary } from '../kyc-request-summary';

// ----------------------------------------------------------------------

interface KycReviewModalProps extends Omit<DialogProps, 'onClose' | 'title'> {
  row: MappedSearchKyc | null;
  /** Which document is under review — decides the assess endpoint the buttons hit. */
  target: KycAssessTarget | null;
  title?: string | null;
  imageLabel?: string | null;
  imageUrl?: string | null;
  loading?: boolean;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
}

export const KycReviewModal: FC<KycReviewModalProps> = ({
  row,
  target,
  title,
  imageLabel,
  imageUrl,
  loading,
  onClose,
  onApprove,
  onReject,
  ...props
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  // Approve and reject both land on the same assess endpoint (they differ only
  // in the decision they send), and the reject dialog is reachable only through
  // the reject button — so one permission gates both. The document summary
  // above stays visible either way: reading a KYC submission is its own surface.
  const assessPerm =
    target === 'commitment' ? PERM.userAssessConsentDocument : PERM.userAssessNationalCard;

  return (
    <Dialog {...props} onClose={onClose} className="ss02">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent sx={{ p: 3 }}>
        <KycRequestSummary row={row} imageLabel={imageLabel} imageUrl={imageUrl} />
      </DialogContent>
      <DialogActions>
        <Grid container spacing={1.5} sx={{ alignItems: 'center', width: '100%' }}>
          <Can perm={assessPerm}>
            <Grid size="grow">
              <Button
                variant="soft"
                color="error"
                fullWidth
                startIcon={<XCircle color={theme.palette.error.main} />}
                onClick={onReject}
                size="large"
              >
                {t('reject')}
              </Button>
            </Grid>
            <Grid size="grow">
              <Button
                variant="soft"
                color="success"
                fullWidth
                startIcon={
                  loading ? undefined : <CheckCircle2 color={theme.palette.success.main} />
                }
                onClick={onApprove}
                loading={loading}
                size="large"
              >
                {t('confirm')}
              </Button>
            </Grid>
          </Can>
        </Grid>
      </DialogActions>
    </Dialog>
  );
};
