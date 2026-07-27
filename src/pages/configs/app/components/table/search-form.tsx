import type { FC } from 'react';

import { CirclePlus } from 'lucide-react';

import { Button, Grid } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { blurThenRun } from '@/utils/blur-then-run';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onCreate?: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onCreate }) => {
  const { t } = useTranslate();

  return (
    <Grid
      container
      spacing={2}
      sx={{
        justifyContent: { xs: 'center', sm: 'space-evenly', md: 'start' },
        alignItems: 'center',
        p: 2,
      }}
    >
      {/* -------- Base currency -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 9 }} />
      {/* -------- Modal -------- */}
      <Can perm={PERM.createAppConfigApiV1AdminAppConfigsPost}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Button
            fullWidth
            variant="text"
            size="large"
            onClick={blurThenRun(onCreate)}
            startIcon={<CirclePlus strokeWidth={1} size={16} />}
          >
            {t('create-new-version')}
          </Button>
        </Grid>
      </Can>
    </Grid>
  );
};
