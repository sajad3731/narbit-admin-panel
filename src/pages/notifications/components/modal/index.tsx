import type { DialogProps } from '@mui/material';
import type { MainNotificationFormData } from 'src/types/notification-config.types';

import { XCircle } from 'lucide-react';
import { type FC, useMemo } from 'react';
import { useForm, FormProvider } from 'react-hook-form';

import {
  Tab,
  Tabs,
  Stack,
  Dialog,
  Button,
  useTheme,
  IconButton,
  DialogTitle,
  useMediaQuery,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';

import { TabPanel } from './components/tab-panel';
import { getTabsConfig } from './components/tabs-config';
import { MainNotificationForm } from './forms/main-form';
import { useNotificationConfigContext } from './modal-context';
import { useNotificationConfigSubmit } from './hooks/use-notification-config-submit';

// ──────────────────────────────────────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────────────────────────────────────

export type NotificationConfigsModalProps = DialogProps & {
  onClose: () => void;
  notificationId?: string;
  notificationType?: string;
  category?: string;
};

// ──────────────────────────────────────────────────────────────────────────────
// Component
// ──────────────────────────────────────────────────────────────────────────────

export const NotificationConfigsModal: FC<NotificationConfigsModalProps> = ({
  onClose,
  notificationId,
  notificationType,
  category,
  ...dialogProps
}) => {
  const { t } = useTranslate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // ─────────────────────────────────────────────────────────────────────────
  // Context
  // ─────────────────────────────────────────────────────────────────────────
  const { state, setActiveTab } = useNotificationConfigContext();

  // ─────────────────────────────────────────────────────────────────────────
  // Form
  // ─────────────────────────────────────────────────────────────────────────
  const methods = useForm<MainNotificationFormData>({
    defaultValues: {
      type: notificationType || '',
      category: category || '',
      description: '',
      isActive: true,
      priority: 'medium',
      smsConfigId: undefined,
      emailConfigId: undefined,
      appPushConfigId: undefined,
      webPushConfigId: undefined,
    },
    mode: 'onSubmit',
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Submit handler
  // ─────────────────────────────────────────────────────────────────────────
  const submitMainFn = async (data: MainNotificationFormData) => {
    console.log('Submitting main notification config:', data);
    // TODO: اینجا API call واقعی برای ذخیره داده اصلی
    // مثال:
    // await updateNotificationConfig(notificationId, data);
  };

  const { submit } = useNotificationConfigSubmit({
    mainForm: methods,
    submitMainFn,
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Tabs config
  // ─────────────────────────────────────────────────────────────────────────
  const tabs = useMemo(
    () =>
      getTabsConfig({
        submitFn: async () => ({ id: 'temp-id' }),
      }),
    []
  );

  // ─────────────────────────────────────────────────────────────────────────
  // Handlers
  // ─────────────────────────────────────────────────────────────────────────
  const handleTabChange = (_event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue as typeof state.activeTab);
  };

  const handleSubmit = async () => {
    try {
      const result = await submit();

      if (result.success) {
        console.log('✅ Submit successful');
        onClose();
      } else {
        console.error('❌ Submit failed:', result.message);
        // TODO: نمایش toast یا alert
      }
    } catch (error) {
      console.error('❌ Submit error:', error);
      // TODO: نمایش toast یا alert
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <Dialog
      {...dialogProps}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          minHeight: isMobile ? '100vh' : '600px',
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: 1,
          borderColor: 'divider',
          pb: 2,
        }}
      >
        {t('notification.config.title')}
        <IconButton onClick={onClose} size="small" edge="end">
          <XCircle />
        </IconButton>
      </DialogTitle>

      {/* Content */}
      <DialogContent sx={{ p: 0 }}>
        <FormProvider {...methods}>
          <Stack direction="column" sx={{ height: '100%' }}>
            {/* Main Form */}
            <Stack sx={{ p: 3, borderBottom: 1, borderColor: 'divider' }}>
              <MainNotificationForm />
            </Stack>

            {/* Tabs */}
            <Tabs
              value={state.activeTab}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                borderBottom: 1,
                // borderColor: 'divider',
                px: 2,
              }}
            >
              {tabs.map((tab) => (
                <Tab key={tab.key} value={tab.key} label={t(tab.label)} iconPosition="start" />
              ))}
            </Tabs>

            {/* Tab Panels */}
            {tabs.map((tab) => (
              <TabPanel key={tab.key} value={tab.key} activeValue={state.activeTab}>
                {tab.content}
              </TabPanel>
            ))}
          </Stack>
        </FormProvider>
      </DialogContent>

      {/* Actions */}
      <DialogActions
        sx={{
          borderTop: 1,
          borderColor: 'divider',
          px: 3,
          py: 2,
        }}
      >
        <Button onClick={onClose} variant="outlined" color="inherit">
          {t('cancel')}
        </Button>
        <Button onClick={handleSubmit} variant="contained" loading={state.mainSubmitting}>
          {t('confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
