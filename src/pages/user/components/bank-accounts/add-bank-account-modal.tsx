import { type FC, useState, useCallback } from 'react';

import { TabList, TabPanel, TabContext } from '@mui/lab';
import {
  Tab,
  Stack,
  Paper,
  Dialog,
  Button,
  DialogTitle,
  DialogContent,
  DialogActions,
  type TabsProps,
  type DialogProps,
} from '@mui/material';

import { useTranslate } from 'src/locales';

// -------------------------------------------------------------------------------- //

type InputType = 'CARD' | 'SHEBA';

interface RenderTabsProps {
  inputType: InputType;
  handleChangeTab: TabsProps['onChange'];
}

const RenderTabs: FC<RenderTabsProps> = ({ inputType, handleChangeTab }) => {
  const { t } = useTranslate('common');
  return (
    <TabContext value={inputType}>
      <Paper sx={{ bgcolor: '#F4F4F5' }}>
        <TabList variant="fullWidth" onChange={handleChangeTab} aria-label="lab API tabs example">
          <Tab label={t('card-number')} value="CARD" />
          <Tab label={t('sheba-number')} value="SHEBA" />
        </TabList>
      </Paper>
      <TabPanel value="CARD">CARD</TabPanel>
      <TabPanel value="SHEBA">SHEBA</TabPanel>
    </TabContext>
  );
};

// -------------------------------------------------------------------------------- //

interface AddBankAccountModalProps extends DialogProps {}

export const AddBankAccountModal: FC<AddBankAccountModalProps> = ({ ...props }) => {
  const [inputType, setInputType] = useState<InputType>('CARD');

  const { t } = useTranslate();

  const handleChangeTab = useCallback((event: React.SyntheticEvent, newValue: typeof inputType) => {
    setInputType(newValue);
  }, []);

  return (
    <Dialog {...props}>
      <DialogTitle>{t('add-new-account')}</DialogTitle>
      <DialogContent>
        <RenderTabs inputType={inputType} handleChangeTab={handleChangeTab} />
      </DialogContent>
      <DialogActions>
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems="center" spacing={1.5}>
          <Button
            variant="outlined"
            onClick={(e) => {
              if (!props.onClose) return;
              props.onClose(e, 'escapeKeyDown');
            }}
          >
            {t('cancel')}
          </Button>
          <Button variant="contained">{t('register-and-review')}</Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
