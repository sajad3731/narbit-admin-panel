import type { FC } from 'react';

import { Button, FormControlLabel, Stack, Switch, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

interface SettlementsControlsProps {
  loading: boolean;
  loaded: boolean;
  disabled: boolean;
  onLoad: () => void;
  onlyMismatches: boolean;
  onOnlyMismatchesChange: (checked: boolean) => void;
}

export const SettlementsControls: FC<SettlementsControlsProps> = ({
  loading,
  loaded,
  disabled,
  onLoad,
  onlyMismatches,
  onOnlyMismatchesChange,
}) => {
  const { t } = useTranslate('common');

  return (
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        justifyContent: { xs: 'center', sm: 'start' },
        gap: 2,
        flexWrap: 'wrap',
      }}
    >
      <Button variant="contained" loading={loading} disabled={disabled} onClick={onLoad}>
        {t('otc-load-settlements')}
      </Button>
      <FormControlLabel
        control={
          <Switch
            checked={onlyMismatches}
            onChange={(_, checked) => onOnlyMismatchesChange(checked)}
          />
        }
        label={t('otc-only-mismatches')}
      />
      {onlyMismatches && !loaded ? (
        <Typography
          variant="caption"
          sx={{
            color: 'warning.main',
          }}
        >
          {t('otc-load-hint')}
        </Typography>
      ) : null}
    </Stack>
  );
};
