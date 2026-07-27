import type { FC } from 'react';

import { CirclePlus } from 'lucide-react';

import { Button, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onCreate?: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onCreate }) => {
  const { t } = useTranslate('common');

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      sx={{
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 2,
        p: 2,
      }}
    >
      <Typography
        variant="h6"
        sx={{
          fontWeight: 700,
        }}
      >
        {t('platform-bank-accounts')}
      </Typography>
      <Can perm={PERM.createPlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPost}>
        <Button
          variant="outlined"
          size="large"
          onClick={onCreate}
          startIcon={<CirclePlus strokeWidth={1.5} size={18} />}
        >
          {t('new-account')}
        </Button>
      </Can>
    </Stack>
  );
};
