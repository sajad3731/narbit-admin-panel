import type { DialogProps } from '@mui/material';
import type { FormValues } from './schema';
import type { TabType } from './use-modal-manager';
import type { MappedSearchNotificationConfigs } from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';

import { XCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { type FC, useMemo, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Tab,
  Box,
  Tabs,
  Stack,
  Dialog,
  Button,
  Switch,
  useTheme,
  TextField,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
  useMediaQuery,
  FormControlLabel,
} from '@mui/material';

import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form';

import { EmailForm } from './form/email-form';
import { useModalManager } from './use-modal-manager';
import { defaultValues, getFormSchema } from './schema';

function a11yProps(index: number) {
  return {
    id: `full-width-tab-${index}`,
    'aria-controls': `full-width-tabpanel-${index}`,
  };
}

interface NotificationConfigsModalProps extends DialogProps {
  notificationConfig?: MappedSearchNotificationConfigs | null;
}

export const NotificationConfigsModal: FC<NotificationConfigsModalProps> = ({
  notificationConfig,
  ...props
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { initializer, close, switchTab, selectedTab, notifConfig } = useModalManager();

  useEffect(() => {
    if (!notificationConfig) return;
    initializer(notificationConfig);
  }, [notificationConfig, initializer, selectedTab]);

  const modalCloseHandler = (e: any) => {
    if (!props.onClose) return;
    props.onClose(e, 'escapeKeyDown');
    close();
  };

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
  });

  const tabs: {
    label: string;
    content: React.JSX.Element;
    key: TabType;
  }[] = useMemo(
    () => [
      { label: t('email'), content: <EmailForm data={notifConfig} />, key: 'EMAIL' },
      { label: t('sms'), content: <EmailForm data={notifConfig} />, key: 'SMS' },
      { label: t('app-push'), content: <EmailForm data={notifConfig} />, key: 'APP_PUSH' },
      { label: t('web-push'), content: <EmailForm data={notifConfig} />, key: 'WEB_PUSH' },
    ],
    [notifConfig, t]
  );

  const activeTab = useMemo(() => tabs.find(({ key }) => key === selectedTab), [selectedTab, tabs]);

  const onSubmit = async (data: any) => {
    const tab1Data = methods.getValues();

    await Promise.all([
      // api.submitTab1(tab1Data),
      // api.submitTab2(tab1Data),
      // api.submitTab3(tab1Data),
      // api.submitTab4(tab1Data),
    ]);
  };

  return (
    <Dialog {...props}>
      <DialogTitle sx={{ m: 0 }} fontSize="20px !important">
        {t('edit-notification')}
        <IconButton
          aria-label="close"
          onClick={(e) => {
            if (!props.onClose) return;
            props.onClose(e, 'escapeKeyDown');
          }}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (tm) => tm.palette.grey[500],
          }}
        >
          <XCircle />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Form methods={methods}>
          <Stack direction="column" gap={2} sx={{ pt: 2 }}>
            <TextField
              value={t(`notification-types.${notificationConfig?.type}`) || ''}
              label={t('notification-type')}
              disabled
            />
            <TextField value="-" label={t('category')} disabled />
            <TextField label={t('description')} sx={{ mb: 1 }} />
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="start"
              height={86}
              border={1}
              borderColor={(tm) => tm.palette.grey[300]}
              borderRadius={1}
              px={2}
            >
              <FormControlLabel label={t('display-in-panel')} control={<Switch />} />
              {/* <Field.Switch name="status" label={t('display-in-panel')} /> */}
            </Stack>
          </Stack>
        </Form>
        <Box sx={{ width: '100%' }}>
          <Tabs
            value={selectedTab}
            onChange={(_event, newValue) => {
              switchTab(newValue);
            }}
            variant={isMobile ? 'scrollable' : 'fullWidth'}
            scrollButtons="auto"
            allowScrollButtonsMobile
            aria-label={t('tabs')}
            sx={{
              direction: 'ltr',
              '.MuiTabs-scrollButtons.Mui-disabled': {
                opacity: 0.3,
              },
              borderBottom: 0.5,
              borderColor: ({ palette }) => palette.action.disabled,
              marginBottom: 3,
            }}
          >
            {tabs.map(({ label, key }, index) => (
              <Tab
                key={key}
                value={key}
                label={label}
                sx={{ fontFamily: 'inherit' }}
                {...a11yProps(index)}
              />
            ))}
          </Tabs>
          {activeTab?.content}
        </Box>
      </DialogContent>
      <DialogActions>
        <Stack direction="row" alignItems="center" justifyContent="start" gap={1}>
          <Button type="button" variant="outlined" onClick={modalCloseHandler}>
            {t('cancel')}
          </Button>
          <Button variant="contained" type="submit">
            {t('confirm')}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
