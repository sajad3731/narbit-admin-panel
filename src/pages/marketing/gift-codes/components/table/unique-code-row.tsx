import type { LabelColor } from '@/components/label';
import type { MappedGiftCodeCampaign } from '@/domains/marketing/mappers/search-gift-code-campaigns.mapper';
import type { FC } from 'react';

import { Download, ListTodo, SquarePen } from 'lucide-react';

import { IconButton, Stack, TableCell, TableRow, Tooltip, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';
import { transformValue } from '@/utils/number';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';
import { ShowCurrency } from '@/components/show-currency';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { CampaignStatusChipMapper } from '@/constants/chips';
import { audienceLabelKey } from '@/types/gift-code.types';

interface UniqueCodeTableRowProps {
  row: MappedGiftCodeCampaign;
  rowNumber: number;
  onEdit: () => void;
  onAddUsers: () => void;
  onDownload: () => void;
  onShowPayout: () => void;
}

export const UniqueCodeTableRow: FC<UniqueCodeTableRowProps> = ({
  row,
  rowNumber,
  onEdit,
  // onAddUsers,
  onDownload,
  onShowPayout,
}) => {
  const { t } = useTranslate('common');

  const statusChip = CampaignStatusChipMapper[row.status_type];
  // Only a campaign that targets a named list has a list to append to.
  // const canAppendAudience = row.audience_type !== CampaignAudienceType.ALL;

  return (
    <TableRow hover>
      <TableCell>{rowNumber}</TableCell>
      {/* name — the description, when the admin wrote one, sits underneath */}
      <TableCell sx={{ maxWidth: 240 }}>
        <Typography variant="body2" noWrap title={row.name}>
          {row.name}
        </Typography>
        {row.description && (
          <Typography
            variant="caption"
            noWrap
            title={row.description}
            sx={{ display: 'block', color: 'text.secondary' }}
          >
            {row.description}
          </Typography>
        )}
      </TableCell>
      <TableCell>{transformValue(row.code_count)}</TableCell>
      <TableCell dir="ltr">{toJalali(row.started_at, 'YYYY/MM/DD HH:mm')}</TableCell>
      <TableCell dir="ltr">{toJalali(row.ended_at, 'YYYY/MM/DD HH:mm')}</TableCell>
      <TableCell>{row.currency_type}</TableCell>
      <TableCell>
        <ShowCurrency persianDigits value={row.reward_amount} currencyType={row.currency_type} />
      </TableCell>
      <TableCell>{t(audienceLabelKey(row.audience_type))}</TableCell>
      <TableCell>
        <ShowCurrency
          persianDigits
          value={row.usage_limit_amount}
          currencyType={row.currency_type}
        />
      </TableCell>
      <TableCell>
        <ShowCurrency persianDigits value={row.used_amount} currencyType={row.currency_type} />
      </TableCell>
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
        <Stack direction="row" sx={{ gap: 0.5 }}>
          {/* The dialog loads the campaign before it can save it, so it takes
              both endpoints — a role holding only one of them cannot edit. */}
          <Can
            allOf={[PERM.marketingGetGiftCodeCampaign, PERM.marketingUpdateUniqueGiftCodeCampaign]}
          >
            <Tooltip title={t('gift.edit-title')}>
              <IconButton size="small" onClick={onEdit} aria-label="edit">
                <SquarePen size={18} />
              </IconButton>
            </Tooltip>
          </Can>
          {/* {canAppendAudience && (
            <Can perm={PERM.marketingAppendGiftCodeCampaignAudience}>
              <Tooltip title={t('gift.add-user-title')}>
                <IconButton size="small" onClick={onAddUsers} aria-label="add-users">
                  <UserRoundPlus size={18} />
                </IconButton>
              </Tooltip>
            </Can>
          )} */}
          <Can perm={PERM.marketingExportGiftCodeCampaignCodes}>
            <Tooltip title={t('gift.download-codes-sheet')}>
              <IconButton size="small" onClick={onDownload} aria-label="download-codes">
                <Download size={18} />
              </IconButton>
            </Tooltip>
          </Can>
          <Can perm={PERM.marketingSearchCampaignPayouts}>
            <Tooltip title={t('gift.payout-list')}>
              <IconButton size="small" onClick={onShowPayout} aria-label="show-payout-users">
                <ListTodo size={18} />
              </IconButton>
            </Tooltip>
          </Can>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
