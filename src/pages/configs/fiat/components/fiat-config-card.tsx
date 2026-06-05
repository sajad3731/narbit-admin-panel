import { type FC } from 'react';

import { Paper, Stack, Typography } from '@mui/material';

import { RHFEnumSwitchWrapper } from 'src/components/rhf-enum-switch-wrapper';
import { useTranslate } from 'src/locales';

interface FiatConfigCardProps {
  mode?: 'EDIT' | null;
  title?: string;
  children?: React.ReactNode;
}

export const FiatConfigCard: FC<FiatConfigCardProps> = ({ title, children }) => {
  const { t } = useTranslate('common');

  return (
    <Paper sx={{ p: 3 }}>
      <Stack direction="column" width="100%" rowGap={3}>
        <Typography variant="body1" fontWeight="bold">
          {title}
        </Typography>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography>{t('status')}</Typography>
          <RHFEnumSwitchWrapper
            name="status"
            activeEnum="ACTIVE"
            inactiveEnum="INACTIVATED_BY_ADMIN"
            activeLabel={t('active')}
            inactiveLabel={t('not-active')}
          />
        </Stack>
      </Stack>
    </Paper>
  );
};
