import type { DialogProps } from '@mui/material';
import type { MappedSearchNotificationConfigs } from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';

import { XCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { type FC, useMemo, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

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

import { Form } from 'src/components/hook-form';

import { TabPanel } from './components/tab-panel';
import { defaultValues, getFormSchema } from './schema';
import { getTabsConfig } from './components/tabs-config';
import { MainNotificationForm } from './forms/main-form';
import { useNotificationConfigContext } from './modal-context';

// ──────────────────────────────────────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────────────────────────────────────

type FormValues = typeof defaultValues;

export type NotificationConfigsModalProps = DialogProps & {
  notificationConfig?: MappedSearchNotificationConfigs | null;
};

// ──────────────────────────────────────────────────────────────────────────────
// Component
// ──────────────────────────────────────────────────────────────────────────────

export const NotificationConfigsModal: FC<NotificationConfigsModalProps> = ({
  notificationConfig,
  ...dialogProps
}) => {
  const { t } = useTranslate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // ─────────────────────────────────────────────────────────────────────────
  // Modal state management
  // ────────────────────────────────────────────────
  const {
    initializer,
    close,
    setActiveTab: switchTab,
    activeTab: selectedTab,
    notifConfig,
  } = useNotificationConfigContext();

  useEffect(() => {
    if (notificationConfig) {
      initializer(notificationConfig);
    }
  }, [notificationConfig, initializer]);

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onSubmit',
  });

  const tabs = useMemo(
    () =>
      getTabsConfig({
        submitFn: async () => ({ id: 'temp-id' }),
      }),
    []
  );

  const activeTab = selectedTab ?? tabs[0].key;

  const onSubmit = async () => {
    const values = methods.getValues();

    try {
      // اینجا submit فرم اصلی انجام می‌شود
      // و بعد submit تب‌ها

      console.log(values);
    } catch (error) {
      console.error(error);
    } finally {
      close();
    }
  };

  return (
    <Dialog maxWidth="md" fullWidth {...dialogProps}>
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          {t('edit-notification')}
          <IconButton onClick={close}>
            <XCircle size={20} />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent>
          {/* فرم اصلی */}
          <MainNotificationForm />

          {/* تب‌ها */}
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => switchTab(newValue)}
            variant={isMobile ? 'scrollable' : 'fullWidth'}
            sx={{ mt: 3 }}
          >
            {tabs.map((tab) => (
              <Tab
                key={tab.key}
                value={tab.key}
                icon={tab.icon}
                iconPosition="start"
                label={tab.label}
              />
            ))}
          </Tabs>

          {/* محتوای تب‌ها */}
          {tabs.map((tab) => (
            <TabPanel key={tab.key} value={tab.key} activeValue={activeTab}>
              {tab.content}
            </TabPanel>
          ))}
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" onClick={close}>
            {t('cancel')}
          </Button>

          <Button type="submit" variant="contained">
            {t('confirm')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
