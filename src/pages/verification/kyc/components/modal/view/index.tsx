import type { MappedSearchKyc } from '@/domains/verification/kyc/mappers/search-kyc.mapper';
import type { DialogProps } from '@/components/dialog';
import type { FC } from 'react';

import { DialogContent, DialogTitle } from '@mui/material';

import { Dialog } from '@/components/dialog';

import { KycRequestSummary } from '../kyc-request-summary';

// ----------------------------------------------------------------------

interface KycViewModalProps extends Omit<DialogProps, 'onClose' | 'title'> {
  row: MappedSearchKyc | null;
  title?: string | null;
  imageLabel?: string | null;
  imageUrl?: string | null;
  onClose: () => void;
}

export const KycViewModal: FC<KycViewModalProps> = ({
  row,
  title,
  imageLabel,
  imageUrl,
  onClose,
  ...props
}) => (
  <Dialog {...props} onClose={onClose} className="ss02">
    <DialogTitle>{title}</DialogTitle>
    <DialogContent sx={{ p: 3 }}>
      <KycRequestSummary row={row} imageLabel={imageLabel} imageUrl={imageUrl} responsiveFacts />
    </DialogContent>
  </Dialog>
);
