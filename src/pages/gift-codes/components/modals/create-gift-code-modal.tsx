import type { FC } from 'react';

import { useEffect, useState } from 'react';

import { DialogTitle, Tab, Tabs } from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { GiftCodeKind } from '@/types/gift-code.types';

import { FixedCodeForm } from './fixed-code-form';
import { UniqueCodeForm } from './unique-code-form';

interface CreateGiftCodeModalProps {
  open: boolean;
  onClose: () => void;
  /** Which tab the dialog opens on — the list tab the admin came from. */
  defaultKind?: GiftCodeKind;
}

/**
 * Creates either kind of gift code. The two kinds share little more than a
 * title, so each tab owns its own form (and its own schema) rather than one
 * form branching on the kind.
 */
export const CreateGiftCodeModal: FC<CreateGiftCodeModalProps> = ({
  open,
  onClose,
  defaultKind = GiftCodeKind.FIXED,
}) => {
  const { t } = useTranslate('common');
  const [kind, setKind] = useState<GiftCodeKind>(defaultKind);

  // Follow the list tab on every open, so the dialog starts where the admin is.
  useEffect(() => {
    if (open) setKind(defaultKind);
  }, [open, defaultKind]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('gift.create-title')}
      </DialogTitle>
      <Tabs
        value={kind}
        variant="fullWidth"
        onChange={(_, value: GiftCodeKind) => setKind(value)}
        sx={{ px: 3, borderBottom: 0.5, borderColor: 'divider' }}
      >
        <Tab value={GiftCodeKind.FIXED} label={t('gift.fixed-codes')} />
        <Tab value={GiftCodeKind.UNIQUE} label={t('gift.unique-codes')} />
      </Tabs>
      {kind === GiftCodeKind.FIXED ? (
        <FixedCodeForm open={open} onClose={onClose} />
      ) : (
        <UniqueCodeForm open={open} onClose={onClose} />
      )}
    </Dialog>
  );
};
