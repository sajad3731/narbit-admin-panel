import { LoadingSection } from '@/components/loading-section';
import { useTranslate } from '@/locales';
import { Grid, Paper } from '@mui/material';
import { type FC } from 'react';
import { useGeneralInfoContext } from './context';
import { ImageBox } from './image-box';

interface VerificationImagesProps {}

export const VerificationImages: FC<VerificationImagesProps> = () => {
  const {
    userKycData,
    userKycDataLoading,
    legalInfo,
    showKycSection,
    legalDocuments,
    legalDocumentsLoading,
  } = useGeneralInfoContext();

  console.log('legalDocuments: ', legalDocuments);

  const { t } = useTranslate();

  if (!showKycSection && !legalInfo && !userKycDataLoading && !legalDocumentsLoading) {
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
        {legalDocuments?.items ? (
          <>
            {legalDocuments.items.map(({ url, document_type }) => (
              <Grid size={{ xs: 12, lg: 6 }}>
                {url && (
                  <ImageBox
                    title={t(`legal-document-types.${document_type}`)}
                    src={url}
                    verificationState="APPROVED"
                  />
                )}
              </Grid>
            ))}
          </>
        ) : (
          <>
            <Grid size={{ xs: 12, lg: 6 }}>
              <ImageBox
                title={t('national-card-image')}
                src={userKycData?.national_card_file?.url}
                verificationState={userKycData?.national_card_assess_type}
                rejectReason={userKycData?.national_card_rejection_reason_type}
              />
            </Grid>
            <Grid size={{ xs: 12, lg: 6 }}>
              <ImageBox
                title={t('commitment-image')}
                src={userKycData?.consent_document_file?.url}
                verificationState={userKycData?.consent_document_assess_type}
                rejectReason={userKycData?.consent_document_rejection_reason_type}
              />
            </Grid>
          </>
        )}
      </Grid>
    </Paper>
  );
};
