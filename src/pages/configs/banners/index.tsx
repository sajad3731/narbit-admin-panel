import { type FC, useState } from 'react';

import { Grid, Paper, Stack, Select, MenuItem, Typography, CircularProgress } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { BANNER_STATUS } from 'src/constants/selects';
import { useSearchUiComponents } from 'src/domains/ui-components/hooks/useSearchComponents';

import { BannerCard } from './components/banner-card';

// ------------------------------------------------------------ //

const Banners: FC = () => {
  // =============== STATES =============== //
  const [bannerStatus, setBannerStatus] = useState<(typeof BANNER_STATUS)[0]['value'] | 'all'>(
    'all'
  );

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const { push } = useRouter();

  // =============== API CALL =============== //
  const { data, isFetching } = useSearchUiComponents({
    isActive: bannerStatus === 'all' ? null : bannerStatus ? true : false,
    uiComponentType: null,
  });

  const rows = data?.rows ?? [];

  return (
    <Stack direction="column" width="100%" rowGap={3} my={3}>
      <Typography variant="h4">{t('banner-pages')}</Typography>
      <Paper className="ss02" sx={{ p: 3, position: 'relative', minHeight: '' }}>
        {isFetching && (
          <Stack
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              inset: 0,
              backdropFilter: 'blur(2px)',
              zIndex: 10,
            }}
            alignItems="center"
            justifyContent="center"
          >
            <CircularProgress />
          </Stack>
        )}
        <Select
          sx={{ mb: 2, width: { xs: '100%', sm: 218 } }}
          value={bannerStatus}
          onChange={(e, newValue) => {
            setBannerStatus(newValue as typeof bannerStatus);
          }}
          defaultValue={t('all')}
        >
          <MenuItem value="all">{t('all')}</MenuItem>
          {BANNER_STATUS.map(({ value, label }) => (
            <MenuItem value={value}>{t(label)}</MenuItem>
          ))}
        </Select>
        <Grid container spacing={2}>
          {rows.map(({ type, id, isActive }) => (
            <Grid size={{ xs: 6, sm: 4, md: 3 }} key={`banners_list_item_${id}`}>
              <BannerCard
                label={t(`ui-components.${type}`) || '-'}
                status={isActive ? 'enable' : 'disable'}
                onClick={() => push(paths.configs.banners.details.replace(':id', id))}
              />
            </Grid>
          ))}
        </Grid>
      </Paper>
    </Stack>
  );
};

export default Banners;
