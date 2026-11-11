import type { FC } from 'react';

import { Button } from '@mui/material';

import { ConfirmDialog } from '@/components/confirm-dialog';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

interface DeleteConfirmProps {
  /** What is being deleted; null keeps the dialog closed. */
  name: string | null;
  loading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const DeleteConfirm: FC<DeleteConfirmProps> = ({ name, loading, onConfirm, onClose }) => {
  const { t } = useTranslate('common');

  return (
    <ConfirmDialog
      open={name !== null}
      title={t('gift-card.delete.title', { name })}
      content={t('gift-card.delete.content')}
      onClose={onClose}
      action={
        <Button variant="contained" color="error" loading={loading} onClick={onConfirm}>
          {t('gift-card.delete.confirm')}
        </Button>
      }
    />
  );
};
