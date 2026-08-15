import type { MappedSearchKyb } from '@/domains/verification/kyb/mappers/search-kyb.mapper';
import type { DialogProps } from '@mui/material';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { CircleCheck, CircleX, X } from 'lucide-react';
import { useEffect } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Stack,
  useTheme,
} from '@mui/material';

import { LegalIdentityStatusType } from '@/api/generated/api';

import { useActivateLegalIdentity } from '@/domains/verification/kyb/hooks/useActivateLegalIdentity';
import { useCheckLegalIdentityPhone } from '@/domains/verification/kyb/hooks/useCheckLegalIdentityPhone';
import { useKybDetail } from '@/domains/verification/kyb/hooks/useKybDetail';
import { useNationalIdLookup } from '@/domains/verification/kyb/hooks/useNationalIdLookup';
import { useRequestProofUpload } from '@/domains/verification/kyb/hooks/useRequestProofUpload';
import { useUpdateLegalRegistry } from '@/domains/verification/kyb/hooks/useUpdateLegalRegistry';
import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Field } from '@/components/hook-form';
import { toast } from '@/components/snackbar';

import { CompanyInfo } from './company-info';
import { defaultValues, getFormSchema, type FormValues } from './schema';
import { SummaryCard } from './summary-card';

// ----------------------------------------------------------------------

interface KybRequestModalProps extends DialogProps {
  row: MappedSearchKyb | null;
  /** Opens the stacked rejection-reason dialog. */
  onReject: () => void;
  /** Switches to the documents dialog. */
  onOpenDocuments: () => void;
}

/**
 * The single dialog behind steps 1, 2 and 4 of the KYB flow.
 *
 * Which step is rendered is decided **only** by the request's status as the
 * backend reports it — nothing about the admin's progress is kept in component
 * state — so closing the dialog mid-flow and reopening it resumes exactly where
 * it left off. Documents live in their own dialog (step 3).
 */
export const KybRequestModal: FC<KybRequestModalProps> = ({
  row,
  onReject,
  onOpenDocuments,
  ...props
}) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');
  const theme = useTheme();

  // Gate the detail request on the dialog being open — the table already has
  // everything the closed dialog would show.
  const legalIdentityId = props.open ? (row?.id ?? null) : null;
  const { data: detail, isLoading } = useKybDetail(legalIdentityId);

  const status = detail?.status_type ?? row?.status_type;

  const isWaitingForCall = status === LegalIdentityStatusType.WAITING_FOR_ADMIN_CALL;
  const isProofUploadRequired = status === LegalIdentityStatusType.PROOF_UPLOAD_REQUIRED;
  const isUnderReview = status === LegalIdentityStatusType.UNDER_REVIEW;
  // ACTIVE / REJECTED / SUSPENDED — the flow is over, the dialog is a read-only view.
  const isSettled = !isWaitingForCall && !isProofUploadRequired && !isUnderReview;

  // =============== FORM =============== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onBlur',
  });

  // =============== API CALL =============== //
  const { mutateAsync: requestProofUpload, isPending: callLoading } = useRequestProofUpload();
  const {
    mutateAsync: lookupNationalId,
    isPending: lookupLoading,
    data: lookupResult,
    reset: resetLookup,
  } = useNationalIdLookup();
  const { mutateAsync: updateRegistry, isPending: saveRegistryLoading } = useUpdateLegalRegistry();
  const {
    mutateAsync: checkPhone,
    isPending: checkPhoneLoading,
    isSuccess: isPhoneVerified,
    reset: resetPhoneCheck,
  } = useCheckLegalIdentityPhone();
  const { mutateAsync: activate, isPending: activateLoading } = useActivateLegalIdentity();

  const savedNationalId = detail?.national_id ?? null;

  // The detail carries the registry we saved, so a resumed request renders the
  // company panel straight from our own DB — Jibit is only called on the first
  // pass through step 2, where `lookupResult` is the only source there is.
  const registry = lookupResult ?? (savedNationalId ? detail : undefined);

  // Start every visit clean — a dialog reopened on another row must not show the
  // previous row's lookup.
  useEffect(() => {
    if (props.open) {
      methods.reset(defaultValues);
      resetLookup();
      resetPhoneCheck();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open, row?.id]);

  // A phone that has been edited since the last check is unverified again, so
  // the activate button locks until the new number is checked.
  const loginPhone = useWatch({ control: methods.control, name: 'login_phone' });
  useEffect(() => {
    resetPhoneCheck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loginPhone]);

  // Resume: show the national id the request was saved with. Guarded on an empty
  // field so a correction the admin is in the middle of typing is never clobbered
  // when the detail refetches.
  useEffect(() => {
    if (!props.open || !savedNationalId) return;
    if (methods.getValues('national_id')) return;

    methods.setValue('national_id', savedNationalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open, savedNationalId]);

  const modalCloseHandler = (e?: any) => {
    props.onClose?.(e ?? {}, 'escapeKeyDown');
  };

  // The lookup input is read-only once the request carries a saved national id;
  // without one (today's backend) the admin has to look it up again by hand.
  const canLookup = isProofUploadRequired || (isUnderReview && !savedNationalId);

  const handleCall = async () => {
    if (!legalIdentityId) return;

    try {
      await requestProofUpload({ id: legalIdentityId });
      toast.success(m('kyb.call-registered'));
      // The invalidated detail comes back as PROOF_UPLOAD_REQUIRED and the
      // dialog moves itself on to the next step.
    } catch (error) {
      // The API error toast is shown globally by the axios interceptor.
      console.error(error);
    }
  };

  const handleLookup = async () => {
    if (!legalIdentityId) return;
    if (!(await methods.trigger('national_id'))) return;

    try {
      await lookupNationalId({
        id: legalIdentityId,
        national_id: methods.getValues('national_id'),
      });
    } catch (error) {
      console.error(error);
    }
  };

  /** Persists a fresh lookup, then hands over to the documents dialog. */
  const handleStartDocumentUpload = async () => {
    if (!legalIdentityId || !registry) return;

    // Nothing was looked up this time round — the panel is showing what the
    // detail already holds, so there is nothing new to write.
    if (!lookupResult) {
      onOpenDocuments();
      return;
    }

    try {
      await updateRegistry({
        id: legalIdentityId,
        national_id: methods.getValues('national_id'),
        ...lookupResult,
      });
      toast.success(m('kyb.registry-saved'));
      onOpenDocuments();
    } catch (error) {
      console.error(error);
    }
  };

  /** Does an account exist for the phone the org will sign in with? */
  const handleCheckPhone = async () => {
    const phone = methods.getValues('login_phone');
    if (!legalIdentityId || !phone) return;

    methods.clearErrors('login_phone');
    resetPhoneCheck();

    try {
      await checkPhone({ id: legalIdentityId, phone_number: phone });
      toast.success(m('kyb.phone-found'));
    } catch (error) {
      console.error(error);
      methods.setError('login_phone', { message: t('kyb.phone-not-found') });
    }
  };

  const handleActivate = async () => {
    const phone = methods.getValues('login_phone');
    if (!legalIdentityId || !phone) return;

    try {
      await activate({ id: legalIdentityId, phone_number: phone });
      toast.success(m('kyb.account-activated'));
      modalCloseHandler();
    } catch (error) {
      console.error(error);
    }
  };

  const successFieldSx = {
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'success.main' },
  };

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      {...props}
      className="ss02"
      slotProps={{
        paper: {
          sx: {
            margin: 0,
            p: { xs: 0, sm: 3 },
          },
        },
      }}
    >
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>
        {t('kyb.request-title')}
        <IconButton
          aria-label="close"
          onClick={modalCloseHandler}
          sx={{ position: 'absolute', right: 8, top: 8, color: (tm) => tm.palette.grey[500] }}
        >
          <X />
        </IconButton>
      </DialogTitle>

      {/* Plain provider, no <form>: every step is driven by its own action
          button, so a native submit would only be an accidental page reload. */}
      <FormProvider {...methods}>
        <DialogContent sx={{ p: { xs: 2, sm: 3 }, pb: { xs: 0, sm: 3 } }}>
          <Stack direction="column" sx={{ gap: 3, alignItems: 'stretch' }}>
            <SummaryCard
              row={row}
              detail={detail}
              status={status}
              loading={isLoading}
              showDocuments={isProofUploadRequired || isUnderReview}
            />

            {(isProofUploadRequired || isUnderReview) && (
              <Stack direction="row" sx={{ gap: 1.5, alignItems: 'flex-start' }}>
                <Field.Text
                  name="national_id"
                  label={t('kyb.national-id')}
                  disabled={!canLookup || lookupLoading}
                  sx={registry ? successFieldSx : undefined}
                  slotProps={{
                    input: {
                      endAdornment: registry ? (
                        <CircleCheck size={20} color={theme.palette.success.main} />
                      ) : undefined,
                    },
                  }}
                />
                {canLookup && (
                  <Can perm={PERM.userNationalIdLookup}>
                    <Button
                      variant="outlined"
                      size="large"
                      onClick={handleLookup}
                      loading={lookupLoading}
                      sx={{ minWidth: 96, height: 56 }}
                    >
                      {t('search')}
                    </Button>
                  </Can>
                )}
              </Stack>
            )}

            {isUnderReview && (
              // Activation needs both endpoints: the phone is checked before the
              // account can be activated, so neither field is of any use alone.
              <Can allOf={[PERM.userCheckLegalIdentityPhone, PERM.userActivateLegalIdentity]}>
                <Field.Text
                  name="login_phone"
                  label={t('kyb.login-phone')}
                  disabled={checkPhoneLoading || activateLoading}
                  onBlur={handleCheckPhone}
                  sx={isPhoneVerified ? successFieldSx : undefined}
                  slotProps={{
                    input: {
                      endAdornment: isPhoneVerified ? (
                        <CircleCheck size={20} color={theme.palette.success.main} />
                      ) : undefined,
                    },
                  }}
                />
                <Field.Text
                  name="org_email"
                  label={t('kyb.org-email')}
                  disabled={checkPhoneLoading || activateLoading}
                />
              </Can>
            )}

            {registry && <CompanyInfo registry={registry} />}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: { xs: 2, sm: 3 } }}>
          <Grid container spacing={1} sx={{ width: '100%', justifyContent: 'end' }}>
            {!isSettled ? (
              <Can perm={PERM.userRejectLegalIdentity}>
                <Grid sx={{ flexGrow: { xs: 1, sm: 0 } }} size={{ xs: 'auto', sm: 'auto' }}>
                  <Button
                    sx={{ width: { xs: '100%', sm: 'fit-content' } }}
                    variant="outlined"
                    color="error"
                    startIcon={<CircleX size={20} />}
                    onClick={onReject}
                  >
                    {t('kyb.reject-request')}
                  </Button>
                </Grid>
              </Can>
            ) : (
              // eslint-disable-next-line react/jsx-no-useless-fragment
              <></>
            )}

            <Grid sx={{ flexGrow: { xs: 1, sm: 0 } }} size={{ xs: 'auto', sm: 'auto' }}>
              <Button
                sx={{ width: { xs: '100%', sm: 'fit-content' } }}
                variant="outlined"
                onClick={modalCloseHandler}
              >
                {t('back')}
              </Button>
            </Grid>

            {isUnderReview && (
              <Can perm={PERM.userGetLegalDocuments}>
                <Grid sx={{ flexGrow: { xs: 1, sm: 0 } }} size={{ xs: 'auto', sm: 'auto' }}>
                  <Button
                    sx={{ width: { xs: '100%', sm: 'fit-content' } }}
                    variant="outlined"
                    onClick={onOpenDocuments}
                  >
                    {t('kyb.documents')}
                  </Button>
                </Grid>
              </Can>
            )}

            {isWaitingForCall && (
              <Can perm={PERM.userUpdateLegalIdentityStatusToProofUploadRequired}>
                <Grid sx={{ flexGrow: { xs: 1, sm: 0 } }} size={{ xs: 'auto', sm: 'auto' }}>
                  <Button
                    sx={{ width: { xs: '100%', sm: 'fit-content' } }}
                    variant="contained"
                    onClick={handleCall}
                    loading={callLoading}
                  >
                    {t('kyb.called')}
                  </Button>
                </Grid>
              </Can>
            )}

            {isProofUploadRequired && (
              <Can allOf={[PERM.userUpdateLegalIdentityRegistry, PERM.userGetLegalDocuments]}>
                <Grid sx={{ flexGrow: { xs: 1, sm: 0 } }} size={{ xs: 12, sm: 'auto' }}>
                  <Button
                    sx={{ width: { xs: '100%', sm: 'fit-content' } }}
                    variant="contained"
                    onClick={handleStartDocumentUpload}
                    loading={saveRegistryLoading}
                    disabled={!registry}
                  >
                    {t('kyb.start-document-upload')}
                  </Button>
                </Grid>
              </Can>
            )}

            {isUnderReview && (
              <Can allOf={[PERM.userCheckLegalIdentityPhone, PERM.userActivateLegalIdentity]}>
                <Grid sx={{ flexGrow: { xs: 1, sm: 0 } }} size={{ xs: 'auto', sm: 'auto' }}>
                  <Button
                    sx={{ width: { xs: '100%', sm: 'fit-content' } }}
                    variant="contained"
                    onClick={handleActivate}
                    loading={activateLoading}
                    disabled={!isPhoneVerified}
                  >
                    {t('kyb.activate-account')}
                  </Button>
                </Grid>
              </Can>
            )}
          </Grid>
        </DialogActions>
      </FormProvider>
    </Dialog>
  );
};
