import type { FC } from 'react';

import { TextField, Tooltip } from '@mui/material';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

interface UnsupportedFilterProps {
  label: string;
}

// ----------------------------------------------------------------------

/**
 * A filter the design asks for and the endpoint cannot answer yet. It is drawn
 * rather than dropped so the toolbar matches the design, and disabled rather
 * than wired so it never lies about what it would narrow.
 */
export const UnsupportedFilter: FC<UnsupportedFilterProps> = ({ label }) => {
  const { t } = useTranslate('common');

  return (
    <Tooltip title={t('filter-not-supported')}>
      {/* A disabled input swallows its own events, so the tooltip listens on a wrapper. */}
      <span>
        <TextField fullWidth disabled label={label} value="" />
      </span>
    </Tooltip>
  );
};
