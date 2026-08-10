import { LoadingSection } from '@/components/loading-section';
import { useTranslate } from '@/locales';
import { Grid, Paper } from '@mui/material';
import { type FC } from 'react';
import { useGeneralInfoContext } from './context';
import { ImageBox } from './image-box';
import { VideoBox } from './video-box';

interface VerificationImagesProps {}

export const VerificationImages: FC<VerificationImagesProps> = () => {
  const { userKycData, userKycDataLoading, legalDocuments, legalDocumentsLoading } =
    useGeneralInfoContext();

  const { t } = useTranslate();

  // Every cell is gated on an actual file: a KYC flow may skip the commitment
  // document, and video KYC only runs on some flows, so an ungated cell would
  // render an empty "no image" frame for a document that simply never existed.
  const nationalCardUrl = userKycData?.national_card_file?.url;
  const consentDocumentUrl = userKycData?.consent_document_file?.url;
  const kycVideoUrl = userKycData?.kyc_video_file?.url;

  const uploadedLegalDocuments = legalDocuments?.items?.filter(({ url }) => Boolean(url));

  const hasAnyDocument = Boolean(
    uploadedLegalDocuments?.length || nationalCardUrl || consentDocumentUrl || kycVideoUrl
  );

  // Nothing renders an empty frame any more, so with no files at all the whole
  // panel would be a bare heading-less box — drop it instead.
  if (!hasAnyDocument && !userKycDataLoading && !legalDocumentsLoading) {
    return null;
  }
  return (
    <Paper sx={{ p: 3, position: 'relative' }}>
      <LoadingSection
        show={userKycDataLoading}
        stackProps={{
          sx: {
            minHeight: 300,
          },
        }}
      />
      <Grid container spacing={5}>
        {uploadedLegalDocuments?.length ? (
          <>
            {uploadedLegalDocuments.map(({ url, document_type }) => (
              <Grid key={`${document_type}-${url}`} size={{ xs: 12, lg: 6 }}>
                <ImageBox
                  title={t(`legal-document-types.${document_type}`)}
                  src={url!}
                  verificationState="APPROVED"
                />
              </Grid>
            ))}
          </>
        ) : (
          <>
            {nationalCardUrl && (
              <Grid size={{ xs: 12, lg: 6 }}>
                <ImageBox
                  title={t('national-card-image')}
                  src={nationalCardUrl}
                  verificationState={userKycData?.national_card_assess_type}
                  rejectReason={userKycData?.national_card_rejection_reason_type}
                />
              </Grid>
            )}
            {consentDocumentUrl && (
              <Grid size={{ xs: 12, lg: 6 }}>
                <ImageBox
                  title={t('commitment-image')}
                  src={consentDocumentUrl}
                  verificationState={userKycData?.consent_document_assess_type}
                  rejectReason={userKycData?.consent_document_rejection_reason_type}
                />
              </Grid>
            )}
            {kycVideoUrl && (
              <Grid size={{ xs: 12, lg: 6 }}>
                <VideoBox
                  title={t('kyc-video')}
                  src={kycVideoUrl}
                  verificationState={userKycData?.kyc_video_status_type}
                  rejectReason={userKycData?.kyc_video_rejection_reason_type}
                  challengeText={userKycData?.kyc_video_challenge_text}
                  attemptCount={userKycData?.kyc_video_user_attempt_count}
                  submittedAt={userKycData?.kyc_video_submitted_at}
                  decidedAt={userKycData?.kyc_video_decided_at}
                />
              </Grid>
            )}
          </>
        )}
      </Grid>
    </Paper>
  );
};
