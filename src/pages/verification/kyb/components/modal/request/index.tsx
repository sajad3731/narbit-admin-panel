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
    data: registry,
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

  // TODO(kyb): the detail endpoint does not return the saved national id, and
  // there is no endpoint that reads back the registry we PATCHed — so a request
  // reopened at PROOF_UPLOAD_REQUIRED/UNDER_REVIEW cannot restore this panel on
  // its own. One of these two has to land on the backend:
  //   1. `national_id` is added to GetLegalIdentityDetailOutputDTOV1 — then this
  //      cast disappears and the auto-lookup below keeps working as written, or
  //   2. a GET registry endpoint is exposed — then drop the auto-lookup and read
  //      the saved values straight from it (no third-party call on resume).
  // Until then the admin re-runs the lookup by hand (see `canLookup`).
  const savedNationalId =
    (detail as { national_id?: string | null } | undefined)?.national_id ?? null;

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

  // Resume: re-fetch the registry for the national id already on the request.
  useEffect(() => {
    if (!props.open || !legalIdentityId || !savedNationalId) return;
    if (registry || lookupLoading) return;

    methods.setValue('national_id', savedNationalId);
    lookupNationalId({ id: legalIdentityId, national_id: savedNationalId }).catch(() => {
      // The API error toast is shown globally by the axios interceptor.
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open, legalIdentityId, savedNationalId]);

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

  /** Persists the looked-up registry, then hands over to the documents dialog. */
  const handleStartDocumentUpload = async () => {
    if (!legalIdentityId || !registry) return;

    try {
      await updateRegistry({
        id: legalIdentityId,
        national_id: methods.getValues('national_id'),
        ...registry,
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
        <DialogContent sx={{ p: 3 }}>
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
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={handleLookup}
                    loading={lookupLoading}
                    sx={{ minWidth: 96, height: 56 }}
                  >
                    {t('search')}
                  </Button>
                )}
              </Stack>
            )}

            {isUnderReview && (
              <>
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
                {/* TODO(kyb): no endpoint accepts the organisation email yet —
                    neither the activate body nor the registry PATCH has a field
                    for it, so this is collected but never sent. Wire it up when
                    the backend adds it. */}
                <Field.Text name="org_email" label={t('kyb.org-email')} />
              </>
            )}

            {registry && <CompanyInfo registry={registry} />}
          </Stack>
        </DialogContent>

        <DialogActions>
          <Grid container spacing={2}>
            {!isSettled ? (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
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
            ) : (
              // eslint-disable-next-line react/jsx-no-useless-fragment
              <></>
            )}

            {/* RTL: the first child sits on the right, so the order here is the
                mirror of the design — «بازگشت» first, the step's action last. */}

            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Button
                sx={{ width: { xs: '100%', sm: 'fit-content' } }}
                variant="outlined"
                onClick={modalCloseHandler}
              >
                {t('back')}
              </Button>
            </Grid>

            {isUnderReview && (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <Button
                  sx={{ width: { xs: '100%', sm: 'fit-content' } }}
                  variant="outlined"
                  onClick={onOpenDocuments}
                >
                  {t('kyb.documents')}
                </Button>
              </Grid>
            )}

            {isWaitingForCall && (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <Button
                  sx={{ width: { xs: '100%', sm: 'fit-content' } }}
                  variant="contained"
                  onClick={handleCall}
                  loading={callLoading}
                >
                  {t('kyb.called')}
                </Button>
              </Grid>
            )}

            {isProofUploadRequired && (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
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
            )}

            {isUnderReview && (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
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
            )}
          </Grid>
        </DialogActions>
      </FormProvider>
    </Dialog>
  );
};
