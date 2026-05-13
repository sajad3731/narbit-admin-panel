import { type FC, useState } from 'react';

import { Grid, Paper, Stack, Select, MenuItem, Typography } from '@mui/material';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { BANNER_STATUS } from 'src/constants/selects';
import { useSearchFeatures } from 'src/domains/features/hooks/useSearchFeatures';

import { BannerCard } from './components/banner-card';

// ------------------------------------------------------------ //

const Banners: FC = () => {
  // =============== STATES =============== //
  const [bannerStatus, setBannerStatus] = useState<(typeof BANNER_STATUS)[0]['value']>('all');

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');

  const { data, isPending, isFetching } = useSearchFeatures(cleanEmptyParams({}));
  const rows = data?.rows ?? [];
  const isLoading = isPending || isFetching;

  return (
    <Stack direction="column" width="100%" rowGap={3} my={3}>
      <Typography variant="h4">{t('banner-pages')}</Typography>
      <Paper className="ss02">
        <Select
          sx={{ mb: 2 }}
          value={bannerStatus}
          onChange={(e, newValue) => {
            setBannerStatus(newValue as typeof bannerStatus);
          }}
        >
          {BANNER_STATUS.map(({ value, label }) => (
            <MenuItem value={value}>{t(label)}</MenuItem>
          ))}
        </Select>
        <Grid container>
          <Grid size={{ xs: 6, sm: 4, md: 3 }}>
            <BannerCard />
          </Grid>
        </Grid>
        {/* ================= */}
      </Paper>
    </Stack>
  );
};

export default Banners;
