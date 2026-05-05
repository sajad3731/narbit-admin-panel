import type { DialogProps, TabsOwnProps } from '@mui/material';
import type { FormValues } from './schema';
import type { MappedSearchNotificationConfigs } from 'src/domains/notifications/mappers/search-notification-configs.mapper';

import { XCircle } from 'lucide-react';
import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';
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

import { Form, Field } from 'src/components/hook-form';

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
  const [selectedTab, setSelectedTab] = useState(0);
  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const modalCloseHandler = (e: any) => {
    if (!props.onClose) return;
    props.onClose(e, 'escapeKeyDown');
  };

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    // mode: 'onSubmit',
  });

  // const debouncedSearch = useDebounce(search!, 1000);

  // const { data, isPending, isFetching } = useSearchNotificationConfigs(
  //   cleanEmptyParams({
  //     ...table,
  //     type,
  //     status,
  //   })
  // );
  // const isLoading = isPending || isFetching;

  const handleChange: TabsOwnProps['onChange'] = (event, newValue) => {
    setSelectedTab(newValue);
  };

  const tabs = [
    { label: t('email'), content: <></> },
    { label: t('sms'), content: <></> },
    { label: t('app-push'), content: <></> },
    { label: t('web-push'), content: <></> },
  ];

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
      <Form methods={methods}>
        <DialogContent>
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
            <Box sx={{ width: '100%' }}>
              <Tabs
                value={selectedTab}
                onChange={handleChange}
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
                {tabs.map((item, index) => (
                  <Tab
                    key={index}
                    label={item.label}
                    sx={{ fontFamily: 'inherit' }}
                    {...a11yProps(index)}
                  />
                ))}
              </Tabs>
              {tabs[selectedTab].content}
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
                <Field.Switch name="status" label={t('display-in-panel')} />
              </Stack>
            </Box>
          </Stack>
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
      </Form>
    </Dialog>
  );
};
