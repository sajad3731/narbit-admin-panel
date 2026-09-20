import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';

import { useEffect, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Box, DialogContent, DialogTitle, Stack, Tab, Table, TableBody, Tabs } from '@mui/material';

import { useTranslate } from '@/locales';

import { toJalali } from '@/utils/date';

import { Dialog, type DialogProps } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';
import { TableHeadCustom, TableNoData } from '@/components/table';
import { VerticalItem } from '@/components/vertical-item';

import { useCampaign } from '@/domains/marketing/hooks/useCampaign';
import { audienceLabelKey } from '@/types/gift-code.types';

import { getUserListSchema, usersListDefaults, type UsersListFormValues } from '../../schema';
import { CampaignUserRole } from '../../types';
import { UserListRow, type UserListRowProps } from '../table/user-list-row';

interface UserListModalProps extends DialogProps {
  campaignId: string | null;
}

/**
 * The campaign's users, as two lists: the referees it rewarded and the
 * referrers who brought them in.
 *
 * Only the summary above the tabs has an endpoint today — the campaign detail
 * itself. Neither list has one, so both tabs render their own empty state; the
 * search box and the table are the shape the answer will be poured into, with
 * nothing standing in for rows the backend cannot give yet.
 */
export const UserListModal: FC<UserListModalProps> = ({ campaignId, ...props }) => {
  const { t } = useTranslate('common');

  const [role, setRole] = useState<CampaignUserRole>(CampaignUserRole.REFEREE);

  const methods = useForm<UsersListFormValues>({
    resolver: zodResolver(getUserListSchema(t) as any),
    defaultValues: usersListDefaults,
  });

  useEffect(() => {
    if (props.open) {
      methods.reset(usersListDefaults);
      setRole(CampaignUserRole.REFEREE);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open]);

  const { data: campaign, isFetching: campaignLoading } = useCampaign(
    props.open ? (campaignId ?? undefined) : undefined
  );

  const isReferee = role === CampaignUserRole.REFEREE;

  // TODO: fill from the referee / referrer search once those endpoints exist —
  // the tab, the search term and the campaign id are what they will be asked
  // with. Until then the list stays empty rather than invented.
  const rows: UserListRowProps[] = [];

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('user') },
    { label: isReferee ? t('gift.date-received') : t('campaign.first-received-date') },
    // Carries the chevron that says the row opens the user.
    { label: '' },
  ];

  return (
    <Dialog
      {...props}
      slotProps={{
        paper: {
          sx: {
            width: '100%',
            maxWidth: 520,
          },
        },
      }}
    >
      <DialogTitle>{t('campaign.users-title')}</DialogTitle>
      <DialogContent sx={{ pb: 3 }}>
        <Stack direction="column" spacing={3}>
          <Stack direction="column" spacing={1}>
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: 'background.neutral',
                p: { xs: 1, sm: 2, md: 3 },
                borderRadius: 1,
              }}
              spacing={2}
            >
              <VerticalItem
                title={t('campaign.name')}
                text={campaign?.name}
                isLoading={campaignLoading}
              />
              <VerticalItem
                title={t('campaign.campaign-type')}
                text={campaign ? t(`campaign.types.${campaign.campaign_type}`) : ''}
                isLoading={campaignLoading}
              />
              <VerticalItem
                title={t('currency')}
                text={campaign?.currency_type_meta?.persian_name || campaign?.currency_type}
                isLoading={campaignLoading}
              />
              <VerticalItem
                title={t('campaign.budget-cap')}
                text={
                  <ShowCurrency
                    persianDigits
                    value={campaign?.usage_limit_amount}
                    currencyType={campaign?.currency_type}
                    typographyProps={{
                      sx: {
                        fontWeight: 'bold',
                      },
                    }}
                  />
                }
                isLoading={campaignLoading}
              />
            </Stack>
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: 'background.neutral',
                p: { xs: 1, sm: 2, md: 3 },
                borderRadius: 1,
              }}
              spacing={2}
            >
              <VerticalItem
                title={t('users')}
                text={campaign ? t(audienceLabelKey(campaign.audience_type)) : ''}
                isLoading={campaignLoading}
              />
              <VerticalItem
                title={t('gift.action')}
                text={
                  campaign?.condition_action_type
                    ? t(`gift.actions.${campaign.condition_action_type}`)
                    : t('gift.no-action')
                }
                isLoading={campaignLoading}
              />
              <VerticalItem
                title={t('gift.start-date')}
                text={toJalali(campaign?.started_at, 'YYYY/MM/DD - HH:mm')}
                isLoading={campaignLoading}
                textTypographyProps={{
                  sx: {
                    direction: 'rtl',
                  },
                }}
              />
              <VerticalItem
                title={t('gift.end-date')}
                text={toJalali(campaign?.ended_at, 'YYYY/MM/DD - HH:mm')}
                isLoading={campaignLoading}
                textTypographyProps={{
                  sx: {
                    direction: 'rtl',
                  },
                }}
              />
            </Stack>
          </Stack>

          <Box>
            <Tabs
              value={role}
              variant="fullWidth"
              onChange={(_, value: CampaignUserRole) => setRole(value)}
              sx={{ borderBottom: 0.5, borderColor: 'divider' }}
            >
              <Tab value={CampaignUserRole.REFEREE} label={t('campaign.referee-users')} />
              <Tab value={CampaignUserRole.REFERRER} label={t('campaign.referrer-users')} />
            </Tabs>
          </Box>

          <Form methods={methods}>
            <Field.Text
              fullWidth
              label={t('users-search')}
              placeholder={t('search-for-a-name-or-contact-number')}
              name="search"
            />
          </Form>

          <Box>
            <Scrollbar fillContent={false} sx={{ maxHeight: 420 }}>
              <Table stickyHeader sx={{ minWidth: 420 }}>
                <TableHeadCustom headCells={TABLE_HEAD} />
                <TableBody>
                  {rows.map((row) => (
                    <UserListRow key={row.userUuid} {...row} />
                  ))}
                  <TableNoData notFound={!rows.length} />
                </TableBody>
              </Table>
            </Scrollbar>
          </Box>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};
