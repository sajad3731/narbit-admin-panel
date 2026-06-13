import { type FC, useState } from 'react';

import { CircularProgress, Grid, MenuItem, Paper, Select, Stack, Typography } from '@mui/material';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { BANNER_STATUS } from 'src/constants/selects';
import { useSearchUiComponents } from 'src/domains/ui-components/hooks/useSearchComponents';
import { useTranslate } from 'src/locales';

import { BannerCard } from './components/banner-card';

// ------------------------------------------------------------ //

const Banners: FC = () => {
  // =============== STATES =============== //
  const [bannerStatus, setBannerStatus] = useState<(typeof BANNER_STATUS)[0]['value']>('all');

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const { push } = useRouter();

  // =============== API CALL =============== //
  const { data, isFetching } = useSearchUiComponents({
    isActive: bannerStatus,
    uiComponentType: null,
  });

  const rows = data?.rows ?? [];

  return (
    <Stack
      direction="column"
      sx={{
        width: '100%',
        rowGap: 3,
        my: 3,
      }}
    >
      <Typography variant="h4">{t('banner-pages')}</Typography>
      <Paper className="ss02" sx={{ p: 3, position: 'relative', minHeight: '' }}>
        {isFetching && (
          <Stack
            sx={{
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              width: '100%',
              height: '100%',
              inset: 0,
              backdropFilter: 'blur(2px)',
              zIndex: 10,
            }}
          >
            <CircularProgress />
          </Stack>
        )}
        <Select
          sx={{ mb: 2, width: { xs: '100%', sm: 218 } }}
          value={bannerStatus}
          onChange={({ target: { value } }) => {
            setBannerStatus(value);
          }}
        >
          {BANNER_STATUS.map(({ value, label }) => (
            <MenuItem value={value}>{t(label)}</MenuItem>
          ))}
        </Select>
        <Grid container spacing={2}>
          {rows.map(({ type, id, isActive }) => (
            <Grid size={{ xs: 6, sm: 4, md: 3 }} key={`banners_list_item_${id}`}>
              <BannerCard
                label={t(`ui-components.${type}`) || '-'}
                isActive={isActive}
                onClick={() => push(paths.banners.details.replace(':id', id))}
              />
            </Grid>
          ))}
        </Grid>
      </Paper>
    </Stack>
  );
};

export default Banners;
