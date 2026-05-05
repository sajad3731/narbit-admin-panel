import type { FC } from 'react';
import type { DialogProps } from '@mui/material';
import type { MappedSearchNotificationConfigs } from 'src/domains/notifications/mappers/search-notification-configs.mapper';

import { XCircle } from 'lucide-react';

import { Dialog, IconButton, DialogTitle, DialogContent, DialogActions } from '@mui/material';

import { useTranslate } from 'src/locales';

interface NotificationCOnfigsModalProps extends DialogProps {
  data?: MappedSearchNotificationConfigs | null;
}

export const NotificationCOnfigsModal: FC<NotificationCOnfigsModalProps> = ({ data, ...props }) => {
  const { t } = useTranslate('common');

  return (
    <Dialog {...props}>
      <DialogTitle sx={{ m: 0 }} fontSize="20px !important">
        {t('edit-notification')}
        <IconButton
          aria-label="close"
          onClick={(e) => {
            if (!props.onClose) return;
            props.onClose(e, 'escapeKeyDown');
          }}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <XCircle />
        </IconButton>
      </DialogTitle>
      <DialogContent />
      <DialogActions />
    </Dialog>
  );
};
