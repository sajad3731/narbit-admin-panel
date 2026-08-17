import type { FC } from 'react';

import { useEffect, useState } from 'react';

import { DialogTitle, Tab, Tabs } from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { GiftCodeType } from '@/api/generated/api';

import { StaticCampaignForm } from './static-campaign-form';
import { UniqueCampaignForm } from './unique-campaign-form';

interface CreateGiftCodeModalProps {
  open: boolean;
  onClose: () => void;
  /** Which tab the dialog opens on — the list tab the admin came from. */
  defaultKind?: GiftCodeType;
}

/**
 * Creates either kind of campaign. The two hit different endpoints and share
 * little more than a title, so each tab owns its own form and schema rather
 * than one form branching on the kind.
 */
export const CreateGiftCodeModal: FC<CreateGiftCodeModalProps> = ({
  open,
  onClose,
  defaultKind = GiftCodeType.STATIC,
}) => {
  const { t } = useTranslate('common');
  const [kind, setKind] = useState<GiftCodeType>(defaultKind);

  // Follow the list tab on every open, so the dialog starts where the admin is.
  useEffect(() => {
    if (open) setKind(defaultKind);
  }, [open, defaultKind]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: '100%',
          },
        },
      }}
      maxWidth="sm"
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('gift.create-title')}
      </DialogTitle>
      <Tabs
        value={kind}
        variant="fullWidth"
        onChange={(_, value: GiftCodeType) => setKind(value)}
        sx={{ px: 3, borderBottom: 0.5, borderColor: 'divider' }}
      >
        <Tab value={GiftCodeType.STATIC} label={t('gift.fixed-codes')} />
        <Tab value={GiftCodeType.UNIQUE} label={t('gift.unique-codes')} />
      </Tabs>
      {kind === GiftCodeType.STATIC ? (
        <StaticCampaignForm open={open} onClose={onClose} />
      ) : (
        <UniqueCampaignForm open={open} onClose={onClose} />
      )}
    </Dialog>
  );
};
