import { m } from 'framer-motion';

import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { RouterLink } from '@/routes/components';

import { useTranslate } from '@/locales';
import { SimpleLayout } from '@/layouts/simple';
import { ServerErrorIllustration } from '@/assets/illustrations';

import { varBounce, MotionContainer } from '@/components/animate';

// ----------------------------------------------------------------------

export const Broken = () => {
  const { t } = useTranslate('error-page');

  return (
    <SimpleLayout
      slotProps={{
        content: { compact: true },
      }}
    >
      <Container component={MotionContainer}>
        <m.div variants={varBounce('in')}>
          <Typography variant="h3" sx={{ mb: 2 }}>
            {t('500.title')}
          </Typography>
        </m.div>

        <m.div variants={varBounce('in')}>
          <Typography sx={{ color: 'text.secondary' }}>{t('500.message')}</Typography>
        </m.div>

        <m.div variants={varBounce('in')}>
          <ServerErrorIllustration sx={{ my: { xs: 5, sm: 10 } }} />
        </m.div>

        <Button component={RouterLink} href="/" size="large" variant="contained">
          {t('500.goHome')}
        </Button>
      </Container>
    </SimpleLayout>
  );
};
