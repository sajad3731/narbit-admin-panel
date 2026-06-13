import type { FC, ReactNode } from 'react';

import { Stack } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Label } from 'src/components/label';

type TabLabelWithNewProps = {
  children: ReactNode;
};

export const TabLabelWithNew: FC<TabLabelWithNewProps> = ({ children }) => {
  const { t } = useTranslate('common');

  return (
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        gap: 1,
      }}
    >
      {children}
      <Label color="info" variant="soft">
        {t('feature-badges.COMING_SOON')}
      </Label>
    </Stack>
  );
};
