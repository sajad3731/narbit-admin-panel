import type { TabsOwnProps } from '@mui/material';

import { type FC, useState } from 'react';

import { Box, Tab, Tabs, Stack, Paper, useTheme, Typography, useMediaQuery } from '@mui/material';

import { useTranslate } from 'src/locales';

import { AccountToAccount } from './components/account-to-account';

// ------------------------------------------------------------ //

type TABS_TYPE = 'ACCOUNT_TO_ACCOUNT' | 'CARD_TO_CARD' | 'RIAL_WITHDRAWAL' | 'CRYPTO_WITHDRAWAL';

// ------------------------------------------------------------ //

const Financial: FC = () => {
  // =============== STATES =============== //
  const [selectedTab, setSelectedTab] = useState<TABS_TYPE>('ACCOUNT_TO_ACCOUNT');

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleChange: TabsOwnProps['onChange'] = (_, newValue) => setSelectedTab(newValue);

  const tabs: Record<TABS_TYPE, FC> = {
    ACCOUNT_TO_ACCOUNT: AccountToAccount,
    CARD_TO_CARD: AccountToAccount,
    RIAL_WITHDRAWAL: AccountToAccount,
    CRYPTO_WITHDRAWAL: AccountToAccount,
  };

  const TabContent: FC = tabs[selectedTab];

  return (
    <>
      <Stack direction="column" width="100%" rowGap={3} my={3}>
        <Typography variant="h4">{t('financial-management')}</Typography>

        {/* تب‌ها */}
        <Box>
          <Tabs
            value={selectedTab}
            onChange={handleChange}
            variant={isMobile ? 'scrollable' : 'fullWidth'}
            scrollButtons="auto"
            sx={{ borderBottom: 0.5, borderColor: 'divider' }}
          >
            <Tab value="ACCOUNT_TO_ACCOUNT" label={t('account-to-account')} />
            <Tab value="CARD_TO_CARD" label={t('card-to-card')} />
            <Tab value="RIAL_WITHDRAWAL" label={t('rial-withdrawal')} />
            <Tab value="CRYPTO_WITHDRAWAL" label={t('crypto-withdrawal')} />
          </Tabs>
        </Box>

        {/* جدول */}
        <Paper>
          <TabContent />
        </Paper>
      </Stack>

      {/* مدال‌ها */}
      {/* <KycReviewModal
        open={modalState.nationalCardReview || modalState.commitmentReview}
        onClose={closeAllModals}
        data={{
          label: modalState.nationalCardReview ? t('review-national-card') : t('review-commitment'),
          imageLabel: modalState.nationalCardReview
            ? t('national-card-image')
            : t('commitment-image'),
          imageUrl: modalState.nationalCardReview
            ? modalState.row?.nationalCardFile?.url
            : modalState.row?.commitmentFile?.url,
          ...modalState.row!,
        }}
        onConfirm={() => {
          if (modalState.nationalCardReview) {
            if (modalState.row?.commitmentStatus !== 'APPROVED')
              openModal('commitmentReview', modalState.row);
            else closeAllModals();
          } else closeAllModals();
        }}
        onReject={() => {
          if (modalState.nationalCardReview) openModal('nationalCardReject', modalState.row);
          else openModal('commitmentReject', modalState.row);
        }}
        className="ss02"
      />

      <KycRejectModal
        open={modalState.nationalCardReject || modalState.commitmentReject}
        onClose={closeAllModals}
        data={{
          label: modalState.nationalCardReject
            ? t('reject-reason-national-card')
            : t('reject-reason-commitment'),
          ...modalState.row!,
        }}
        onConfirm={closeAllModals}
        onReject={() => {
          if (modalState.nationalCardReject) openModal('nationalCardReview', modalState.row);
          else openModal('commitmentReview', modalState.row);
        }}
        slotProps={{
          paper: { sx: { minWidth: { xs: 350, sm: 480 } } },
        }}
      />

      <KycViewModal
        open={modalState.nationalCardView || modalState.commitmentView}
        onClose={closeAllModals}
        data={{
          label: modalState.nationalCardView ? t('view-national-card') : t('view-commitment'),
          imageLabel: modalState.nationalCardView
            ? t('national-card-image')
            : t('commitment-image'),
          imageUrl: modalState.nationalCardView
            ? modalState.row?.nationalCardFile?.url
            : modalState.row?.commitmentFile?.url,
          ...modalState.row!,
        }}
      /> */}
    </>
  );
};

export default Financial;
