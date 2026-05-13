import { type FC } from 'react';

import { Paper, Stack, Select, MenuItem, Typography } from '@mui/material';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { useSearchFeatures } from 'src/domains/features/hooks/useSearchFeatures';

// ------------------------------------------------------------ //

const Banners: FC = () => {
  // =============== STATES =============== //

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
          // value={age}
          // onChange={handleChange}
        >
          <MenuItem value="">همه</MenuItem>
        </Select>
        {/* ================= */}
        {/* ================= */}
      </Paper>
    </Stack>
  );
};

export default Banners;
