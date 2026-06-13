import type { FC } from 'react';

import { Stack } from '@mui/material';

import { useTranslate } from 'src/locales';

import { EmptyContent } from 'src/components/empty-content';

export const ComingSoonTab: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Stack
      sx={{
        py: 6,
      }}
    >
      <EmptyContent
        filled
        title={t('feature-display-types.COMING_SOON')}
        description={t('api-not-available')}
      />
    </Stack>
  );
};
