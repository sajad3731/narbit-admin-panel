import type { LabelColor } from '@/components/label';
import type { MappedCampaign } from '@/domains/marketing/mappers/search-campaigns.mapper';
import type { FC } from 'react';

import { Copy, ListTodo, SquarePen, UserRoundPlus } from 'lucide-react';

import {
  Chip,
  IconButton,
  Stack,
  TableCell,
  TableRow,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';
import { ShowCurrency } from '@/components/show-currency';

import { CampaignAudienceType } from '@/api/generated/api';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { CampaignStatusChipMapper } from '@/constants/chips';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { audienceLabelKey } from '@/types/gift-code.types';

interface CampaignTableRowProps {
  row: MappedCampaign;
  rowNumber: number;
  onEdit: () => void;
  onAddUsers: () => void;
  onShowUsers?: () => void;
}

export const CampaignTableRow: FC<CampaignTableRowProps> = ({
  row,
  rowNumber,
  onEdit,
  onAddUsers,
  onShowUsers,
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const { copy } = useCopyToClipboard();

  const statusChip = CampaignStatusChipMapper[row.status_type];
  // Only a campaign that targets a named list has a list to append to.
  const canAppendAudience = row.audience_type === CampaignAudienceType.SPECIFIC;

  return (
    <TableRow
    // hover
    // selected={selected}
    // aria-checked={selected}
    // tabIndex={-1}
    // onClick={(e) => {
    //   e.stopPropagation();
    //   e.preventDefault();
    //   if (!onRowAction) return;
    //   onRowAction();
    // }}
    // sx={{ cursor: 'pointer' }}
    >
      <TableCell>{rowNumber}</TableCell>
      <TableCell sx={{ maxWidth: 240 }}>
        <Typography variant="body2" noWrap title={row.name}>
          {row.name}
        </Typography>
      </TableCell>
      <TableCell>{t(`campaign.types.${row.campaign_type}`)}</TableCell>
      <TableCell>{row.currency_type}</TableCell>
      <TableCell dir="ltr">{toJalali(row.started_at, 'YYYY/MM/DD HH:mm')}</TableCell>
      <TableCell dir="ltr">{toJalali(row.ended_at, 'YYYY/MM/DD HH:mm')}</TableCell>
      <TableCell>
        <ShowCurrency
          persianDigits
          value={row.usage_limit_amount}
          currencyType={row.currency_type}
        />
      </TableCell>
      <TableCell>{t(audienceLabelKey(row.audience_type))}</TableCell>
      <TableCell>
        {row.condition_action_type
          ? t(`gift.actions.${row.condition_action_type}`)
          : t('gift.no-action')}
      </TableCell>
      <TableCell>
        <Label color={statusChip.color as LabelColor} variant="soft">
          {t(statusChip.label as string)}
        </Label>
      </TableCell>
      <TableCell>
        <Stack direction="row" sx={{ gap: 1 }}>
          {/* The dialog loads the campaign before it can save it, so it takes
              both endpoints — a role holding only one of them cannot edit. */}
          <Can allOf={[PERM.marketingGetCampaign, PERM.marketingUpdateCampaign]}>
            <Tooltip title={t('campaign.edit-title')}>
              <IconButton size="small" onClick={onEdit} aria-label="edit">
                <SquarePen size={18} />
              </IconButton>
            </Tooltip>
          </Can>
          {canAppendAudience && (
            <Can perm={PERM.marketingAppendCampaignAudience}>
              <Tooltip title={t('campaign.add-user-title')}>
                <IconButton size="small" onClick={onAddUsers} aria-label="add-users">
                  <UserRoundPlus size={18} />
                </IconButton>
              </Tooltip>
            </Can>
          )}
          {/* The dialog shows the campaign above the two user lists, and each
              half has its own endpoint — it opens while either one answers. */}
          <Can anyOf={[PERM.marketingGetCampaign, PERM.marketingSearchReferralCampaignPayouts]}>
            <Tooltip title={t('gift.campaign-users')}>
              <IconButton size="small" onClick={onShowUsers} aria-label="show-payout-users">
                <ListTodo size={18} />
              </IconButton>
            </Tooltip>
          </Can>
          <Tooltip title={t('copy-uuid')}>
            <Chip
              variant="soft"
              color="info"
              label={t('uuid')}
              clickable
              component="div"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void copy(row.id);
              }}
              icon={<Copy size={15} color={theme.palette.info.main} />}
            />
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
