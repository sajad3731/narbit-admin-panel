import type { DialogProps } from '@mui/material';

import { type FC } from 'react';

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { DetailRow } from '@/components/detail-row';
import type { MappedKybDetail } from '@/domains/verification/kyb/mappers/kyb-detail.mapper';
import { CompanyInfo } from '@/pages/verification/kyb/components/modal/request/company-info';

interface StatusModalProps extends DialogProps {
  legalInfo?: MappedKybDetail | null;
  isLoading?: boolean;
}

export const LegalInfo: FC<StatusModalProps> = ({ legalInfo, isLoading, ...dialogProps }) => {
  const { t } = useTranslate('common');

  return (
    <Dialog
      {...dialogProps}
      // slotProps={{
      //   paper: { sx: { minWidth: { sm: 480 } } },
      // }}
    >
      <DialogTitle>{t('organization-information')}</DialogTitle>
      <DialogContent sx={{ paddingTop: '10px !important' }}>
        <Stack direction="column" spacing={2}>
          <DetailRow value={legalInfo?.national_id} label={t('organization-information')} />
          <CompanyInfo registry={legalInfo} isLoading={isLoading} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'end',
            gap: 1.5,
          }}
        >
          <Button
            type="button"
            variant="outlined"
            onClick={(e) => {
              if (!dialogProps?.onClose) return;
              dialogProps?.onClose(e, 'escapeKeyDown');
            }}
          >
            {t('cancel')}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
