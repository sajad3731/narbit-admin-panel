import type {
  GiftCardDiscountCodeAudienceMemberOutputDTOV1,
  GiftCardDiscountCodeOutputDTOV1,
} from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';

import { Download, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Button,
  Chip,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tooltip,
} from '@mui/material';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyContent } from '@/components/empty-content';
import { Field, Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';
import { UsernameLink } from '@/components/username-link';

import { useRoles } from '@/auth/context/use-roles';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import {
  useDiscountAudience,
  useRemoveDiscountAudienceMember,
} from '@/domains/gift-cards/hooks/useDiscountCodes';
import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';
import { useTranslate } from '@/locales';
import { toApiDateTime } from '@/utils/date';
import { tablePageCorrection } from '@/utils/table';

import {
  getTableLoadState,
  staleBodySx,
  TableFetchingBar,
} from '../../../components/table-fetching';
import { displayPhone, fDateTime } from '../../../utils';
import { AudienceUploadDialog, downloadAudienceSample } from './audience-upload-dialog';

// ----------------------------------------------------------------------

type Member = GiftCardDiscountCodeAudienceMemberOutputDTOV1;

interface AudienceFilters {
  user_uuid: string;
  created_at_from: unknown;
  created_at_to: unknown;
}

const filterDefaults: AudienceFilters = {
  user_uuid: '',
  created_at_from: null,
  created_at_to: null,
};

const memberName = (member: Member) =>
  [member.user?.first_name, member.user?.last_name].filter(Boolean).join(' ') ||
  member.user?.phone_number ||
  member.user_uuid;

/**
 * The users a `SPECIFIC` code is limited to. A code open to everyone has no list to
 * manage, and the API refuses an upload for it, so the tab says so instead of offering one.
 */
export const AudienceTab: FC<{ code: GiftCardDiscountCodeOutputDTOV1 }> = ({ code }) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();
  const codeId = code.gift_card_discount_code_uuid;
  const isSpecific = code.audience_type === 'SPECIFIC';
  // A deleted code only reads.
  const writable = !code.is_deleted;

  const table = useTable({ defaultRowsPerPage: 25 });
  const methods = useForm<AudienceFilters>({ defaultValues: filterDefaults });
  const filters = useWatch({ control: methods.control }) as AudienceFilters;
  useResetPageOnChange(table, [filters]);

  const query = useDiscountAudience(
    codeId,
    {
      user_uuids: filters.user_uuid ? [filters.user_uuid] : undefined,
      created_at_from: toApiDateTime(filters.created_at_from as never, 'start') ?? undefined,
      created_at_to: toApiDateTime(filters.created_at_to as never, 'end') ?? undefined,
      page: tablePageCorrection(table.page),
      page_size: table.rowsPerPage,
    },
    isSpecific
  );
  const { data } = query;
  const load = getTableLoadState(query);
  const rows = data?.items ?? [];

  const remove = useRemoveDiscountAudienceMember(codeId);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState<Member | null>(null);

  const confirmRemove = async () => {
    if (!removing) return;
    try {
      await remove.mutateAsync(removing.user_uuid);
      toast.success(t('gift-card.discount.audience-tab.removed'));
      setRemoving(null);
    } catch {
      // the axios interceptor toasts; a 404 (already removed) is toasted by the mutation
      setRemoving(null);
    }
  };

  if (!isSpecific) {
    return (
      <Paper>
        <EmptyContent
          title={t('gift-card.discount.audience-tab.all-title')}
          description={t('gift-card.discount.audience-tab.all-help')}
          sx={{ py: 8 }}
        />
      </Paper>
    );
  }

  const canRemove = writable && can(PERM.cardServiceRemoveGiftCardDiscountCodeAudienceMember);

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.user') },
    { label: t('gift-card.fields.phone') },
    { label: t('gift-card.fields.kyc-level') },
    { label: t('gift-card.discount.fields.added-by') },
    { label: t('gift-card.discount.fields.added-at') },
    ...(canRemove ? [{ label: t('action'), align: 'center' as const, width: 72 }] : []),
  ];

  return (
    <>
      <Paper>
        <Form methods={methods}>
          <Grid container spacing={2} sx={{ p: 2, alignItems: 'center' }}>
            {/* The picker searches users: without that role it would only raise 403s. */}
            {can(PERM.userSearchUsers) && (
              <Grid size={{ xs: 12, md: 4 }}>
                <Field.UserAutocomplete name="user_uuid" label={t('gift-card.fields.user')} />
              </Grid>
            )}
            <Grid size={{ xs: 12, md: 4.5 }} className="ss02">
              <Field.DateRangePicker
                startName="created_at_from"
                endName="created_at_to"
                startLabel={t('from-date')}
                endLabel={t('to-date')}
                clearable
              />
            </Grid>
            <Grid size={{ xs: 12, md: 'grow' }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ justifyContent: { md: 'flex-end' }, flexWrap: 'wrap', rowGap: 1 }}
              >
                <Button
                  variant="outlined"
                  color="inherit"
                  startIcon={<Download size={16} />}
                  onClick={downloadAudienceSample}
                >
                  {t('gift-card.discount.upload.sample')}
                </Button>
                {writable && (
                  <Can perm={PERM.cardServiceAppendGiftCardDiscountCodeAudience}>
                    <Button
                      variant="contained"
                      startIcon={<UserPlus size={16} />}
                      onClick={() => setUploading(true)}
                    >
                      {t('gift-card.discount.audience-tab.add')}
                    </Button>
                  </Can>
                )}
              </Stack>
            </Grid>
          </Grid>
        </Form>
        <TableFetchingBar active={load.showBar} />
        <Scrollbar>
          <Table
            aria-busy={load.showBar}
            sx={{ minWidth: 800, fontVariantNumeric: 'tabular-nums' }}
            className="ss02"
          >
            <TableHeadCustom headCells={TABLE_HEAD} />
            <TableBody sx={staleBodySx(load.stale)}>
              {load.showSkeleton ? (
                <TableSkeleton rowCount={5} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((member) => (
                    <TableRow
                      key={member.user_uuid}
                      hover
                      sx={{ '& td': { borderBottomStyle: 'dashed' } }}
                    >
                      <TableCell>
                        <UsernameLink
                          id={member.user_uuid}
                          username={displayPhone(member.user) ?? (member.user ? undefined : '-')}
                          firstName={member.user?.first_name ?? undefined}
                          lastName={member.user?.last_name ?? undefined}
                        />
                      </TableCell>
                      <TableCell dir="ltr" sx={{ textAlign: 'start' }}>
                        {member.user?.phone_number ?? '-'}
                      </TableCell>
                      <TableCell>
                        {member.user ? (
                          <Chip
                            size="small"
                            variant="outlined"
                            label={t(`kyc-level.${member.user.kyc_level_type}`)}
                          />
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell>{member.created_by_admin ?? '-'}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {fDateTime(member.created_at)}
                      </TableCell>
                      {canRemove && (
                        <TableCell align="center">
                          <Tooltip title={t('gift-card.discount.audience-tab.remove')}>
                            <IconButton
                              size="small"
                              color="error"
                              aria-label={t('gift-card.discount.audience-tab.remove-user', {
                                name: memberName(member),
                              })}
                              onClick={() => setRemoving(member)}
                            >
                              <Trash2 size={18} />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                  <TableNoData notFound={!rows.length} />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>
        <TablePaginationCustom
          page={table.page}
          count={data?.total_count ?? 0}
          rowsPerPage={table.rowsPerPage}
          rowsPerPageOptions={[10, 25, 50]}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>

      <AudienceUploadDialog
        codeId={codeId}
        code={code.code}
        open={uploading}
        onClose={() => setUploading(false)}
      />
      <ConfirmDialog
        open={removing !== null}
        title={t('gift-card.discount.audience-tab.remove-title')}
        content={t('gift-card.discount.audience-tab.remove-content', {
          name: removing ? memberName(removing) : '',
        })}
        onClose={() => setRemoving(null)}
        action={
          <Button
            variant="contained"
            color="error"
            loading={remove.isPending}
            onClick={() => void confirmRemove()}
          >
            {t('gift-card.discount.audience-tab.remove')}
          </Button>
        }
      />
    </>
  );
};
