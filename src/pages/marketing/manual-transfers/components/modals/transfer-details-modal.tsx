import type { TransferRecipientsFormValues } from '../../schema';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';

import { ChevronLeft } from 'lucide-react';

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Skeleton,
  Stack,
} from '@mui/material';

import { fullNameCreator } from '@/utils/string';

import { useTranslate } from '@/locales';

import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { ManualTransferAudienceType, ManualTransferType } from '@/api/generated/api';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';

import { searchManualTransferRecipientsConfig } from '@/configs/search-configs';
import { useInfiniteSearchManualTransferRecipients } from '@/domains/marketing/hooks/useInfiniteSearchManualTransferRecipients';
import { useManualTransfer } from '@/domains/marketing/hooks/useManualTransfer';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { Dialog } from '@/components/dialog';
import { EmptyContent } from '@/components/empty-content';
import { Field, Form } from '@/components/hook-form';

import { getTransferRecipientsSchema, transferRecipientsDefaults } from '../../schema';
import { RecipientRow } from '../recipient-row';
import { TransferHeading, TransferSummary } from '../transfer-summary';

// ----------------------------------------------------------------------

interface TransferDetailsModalProps {
  open: boolean;
  onClose: () => void;
  manualTransferId: string | null;
}

// ----------------------------------------------------------------------

/**
 * One transfer, with the accounts it actually paid. The recipient rows carry an
 * amount but no currency of their own, so the list waits for the transfer and
 * reads its currency from there.
 */
export const TransferDetailsModal: FC<TransferDetailsModalProps> = ({
  open,
  onClose,
  manualTransferId,
}) => {
  const { t } = useTranslate('common');

  const { push } = useRouter();

  const { can } = useRoles();
  // Reading the transfer and reading who it paid are two permissions: without
  // the second one the list is not rendered, and nothing is asked for.
  const canReadRecipients = can(PERM.marketingSearchManualTransferRecipients);
  // The chevron leads to the recipient's page — only offered when it would open.
  const canOpenUser = can(PERM.userGetUser);

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getTransferRecipientsSchema(t), [t]);

  const methods = useForm<TransferRecipientsFormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: transferRecipientsDefaults,
  });

  // Each opening starts from an empty box — the previous transfer's search would
  // otherwise filter a list it has nothing to do with.
  useEffect(() => {
    if (open) methods.reset(transferRecipientsDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // No `table` — the list pages itself as the admin scrolls.
  const params = useTableSearchParams<{ search?: string | null }, TransferRecipientsFormValues>({
    control: methods.control,
    searchField: 'search',
    searchConfig: searchManualTransferRecipientsConfig,
  });

  const { data: transfer, isFetching: isTransferLoading } = useManualTransfer(
    open ? manualTransferId : null
  );

  const {
    data: recipients,
    isLoading: areRecipientsLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteSearchManualTransferRecipients(
    open && canReadRecipients ? manualTransferId : null,
    params.search,
    transfer?.currency_type,
    transfer?.currency_type_meta
  );

  const rows = recipients?.rows ?? [];

  // The list is held back until the transfer's currency arrives, so it counts
  // as loading for that long too — not as empty.
  const isListLoading = isTransferLoading || areRecipientsLoading;

  // One recipient needs no search box; a group can run to thousands.
  const isGroup = transfer?.audience_type === ManualTransferAudienceType.GROUP;

  // The pages are hidden from the admin: the next one is fetched as the end of
  // the list comes into view inside its own scroll container.
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) fetchNextPage();
      },
      { root: scrollRef.current, rootMargin: '120px' }
    );

    if (open && sentinel && hasNextPage && !isFetchingNextPage) {
      observer.observe(sentinel);
    }

    return () => observer.disconnect();
  }, [open, hasNextPage, isFetchingNextPage, fetchNextPage, rows.length]);

  const openUser = (userUuid: string) => {
    onClose();
    push(paths.users.details.replace(':id', userUuid));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { maxWidth: 480 } } }}
    >
      <DialogTitle>{t('manual-transfer.details')}</DialogTitle>

      <DialogContent className="ss02">
        <Stack sx={{ gap: 3 }}>
          <TransferHeading
            title={transfer?.title}
            description={transfer?.description}
            loading={isTransferLoading}
          />

          <TransferSummary
            loading={isTransferLoading}
            summary={
              transfer && {
                recipientCount: transfer.recipient_count,
                amountPerRecipient: transfer.amount_per_recipient,
                totalAmount: transfer.total_amount,
                maxTotalAmount: transfer.max_total_amount,
                isReward: transfer.manual_transfer_type === ManualTransferType.REWARD,
                isNotificationEnabled: transfer.is_notification_enabled,
                currencyType: transfer.currency_type,
                currencyName: transfer.currency_type_meta?.persian_name,
                senderUserUuid: transfer.sender.user_uuid,
              }
            }
          />

          {/* A role that may read the transfer but not who it paid still gets
              the summary above — only this section goes. */}
          {canReadRecipients && (
            <>
              {isGroup && (
                <Form methods={methods}>
                  <Field.Text
                    fullWidth
                    name="search"
                    label={t('users-search')}
                    placeholder={t('search-for-a-name-or-contact-number')}
                  />
                </Form>
              )}

              <Box ref={scrollRef} sx={{ maxHeight: 400, overflowY: 'auto' }}>
                {isListLoading ? (
                  Array.from({ length: 3 }, (_, index) => <Skeleton key={index} height={80} />)
                ) : rows.length ? (
                  rows.map((row) => (
                    <RecipientRow
                      key={row.id}
                      fullName={fullNameCreator(row.first_name, row.last_name)}
                      phoneNumber={row.phone_number}
                      action={
                        canOpenUser && (
                          <IconButton
                            aria-label={t('manual-transfer.open-user')}
                            onClick={() => openUser(row.user_uuid)}
                          >
                            <ChevronLeft size={24} />
                          </IconButton>
                        )
                      }
                    />
                  ))
                ) : (
                  <EmptyContent sx={{ py: 5 }} />
                )}

                {isFetchingNextPage && <Skeleton height={80} />}
                {/* Watched by the observer above — reaching it loads the next page. */}
                {hasNextPage && <Box ref={sentinelRef} sx={{ height: 1 }} />}
              </Box>
            </>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" onClick={onClose}>
          {t('back')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
