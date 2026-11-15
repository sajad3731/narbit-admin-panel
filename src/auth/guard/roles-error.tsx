import { useState } from 'react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { ServerErrorIllustration } from '@/assets/illustrations';
import { useTranslate } from '@/locales';

import { useAuthContext } from '@/auth/context/use-auth-context';

// ----------------------------------------------------------------------
// Shown instead of the dashboard when the admin's roles could not be loaded.
// Rendering the app with no roles would put a 403 on every page, which reads
// as "no access" when the real cause is a failed request.

export const RolesError = () => {
  const { t } = useTranslate('error-page');
  const { reloadRoles, logout } = useAuthContext();
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await reloadRoles();
    } finally {
      setRetrying(false);
    }
  };

  return (
    <Stack sx={{ justifyContent: 'center', alignItems: 'center', minHeight: '100vh', p: 3 }}>
      <Typography variant="h3" sx={{ mb: 2 }} align="center">
        {t('roles.title')}
      </Typography>

      <Typography sx={{ color: 'text.secondary' }} align="center">
        {t('roles.message')}
      </Typography>

      <ServerErrorIllustration sx={{ my: { xs: 5, sm: 10 } }} />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ width: { xs: 1, sm: 'auto' } }}
      >
        <Button
          size="large"
          variant="contained"
          sx={{ minWidth: 190 }}
          loading={retrying}
          onClick={handleRetry}
        >
          {t('roles.retry')}
        </Button>
        <Button size="large" variant="outlined" sx={{ minWidth: 190 }} onClick={logout}>
          {t('roles.logout')}
        </Button>
      </Stack>
    </Stack>
  );
};
