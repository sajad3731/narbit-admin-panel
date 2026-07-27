import { m } from 'framer-motion';

import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { RouterLink } from '@/routes/components';
import { useRouter } from '@/routes/hooks';

import { ForbiddenIllustration } from '@/assets/illustrations';
import { useTranslate } from '@/locales';

import { varBounce } from '@/components/animate';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';

// ----------------------------------------------------------------------

export const AccessForbidden = () => {
  const { t } = useTranslate('error-page');
  const router = useRouter();

  return (
    <Stack sx={{ justifyContent: 'center', alignItems: 'center', minHeight: '100vh', p: 3 }}>
      <m.div variants={varBounce('in')}>
        <Typography variant="h3" sx={{ mb: 2 }} align="center">
          {t('403.title')}
        </Typography>
      </m.div>

      <m.div variants={varBounce('in')}>
        <Typography sx={{ color: 'text.secondary' }} align="center">
          {t('403.message')}
        </Typography>
      </m.div>

      <m.div variants={varBounce('in')}>
        <ForbiddenIllustration sx={{ my: { xs: 5, sm: 10 } }} />
      </m.div>

      <Grid container sx={{ alignItems: 'center', justifyContent: 'center' }} spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Button
            onClick={() => router.back()}
            size="large"
            variant="contained"
            sx={{ minWidth: 190 }}
            fullWidth
          >
            {t('403.go-back')}
          </Button>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Button
            component={RouterLink}
            href="/"
            size="large"
            variant="contained"
            sx={{ minWidth: 190 }}
            fullWidth
          >
            {t('403.go-home')}
          </Button>
        </Grid>
      </Grid>
    </Stack>
  );
};
