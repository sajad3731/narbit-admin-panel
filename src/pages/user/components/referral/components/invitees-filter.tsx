import type { FC } from 'react';

import { ToggleButton, ToggleButtonGroup, Tooltip } from '@mui/material';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

/**
 * The design filters «افراد دعوت شده» by whether the invitee finished KYC.
 * Nothing on the referral DTO says so and the endpoint takes no filter beyond
 * paging, so «همه» is the only reachable option and the other one stays
 * disabled — with no count on it — rather than lying about what it would filter.
 */
export const InviteesFilter: FC = () => {
  const { t } = useTranslate('common');

  const buttonSx = { px: 1.5, py: 0.5, borderRadius: 1, typography: 'caption' } as const;

  return (
    <ToggleButtonGroup exclusive size="small" value="ALL" sx={{ gap: 1, border: 'none', mb: 2 }}>
      <ToggleButton value="ALL" sx={buttonSx}>
        {t('all')}
      </ToggleButton>
      <Tooltip title={t('filter-not-supported')}>
        {/* A disabled button swallows its own events, so the tooltip listens on a wrapper. */}
        <span>
          <ToggleButton disabled value="VERIFIED" sx={buttonSx}>
            {t('kyc-verified')}
          </ToggleButton>
        </span>
      </Tooltip>
    </ToggleButtonGroup>
  );
};
