import type { TabsOwnProps } from '@mui/material';

import {
  ArrowRightLeft,
  Copy,
  CreditCard,
  IdCard,
  Repeat,
  SquareActivity,
  Users,
  Wallet as WalletIcon,
} from 'lucide-react';
import { type FC, useState } from 'react';

import {
  Box,
  Chip,
  Paper,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';

import { useParams } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { useUser } from '@/domains/user/hooks/useUser';
import { useTranslate } from '@/locales';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { toast } from '@/components/snackbar';

import { BankAccounts } from './components/bank-accounts';
import { Events } from './components/events';
import { GeneralInfo } from './components/general-info';
import { GeneralInfoContextProvider } from './components/general-info/components/context';
import { Referral } from './components/referral';
import { Trades } from './components/trades';
import { Transactions } from './components/transactions';
import { Wallet } from './components/wallet';

const User: FC = () => {
  const [value, setValue] = useState(0);

  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { id } = useParams();
  const { data: user, isFetching } = useUser(id);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(m('common.copy-success'));
    } catch (err) {
      console.error('Failed to copy: ', err);
      toast.error(m('common.copy-failed'));
    }
  };

  function a11yProps(index: number) {
    return {
      id: `full-width-tab-${index}`,
      'aria-controls': `full-width-tabpanel-${index}`,
    };
  }

  const handleChange: TabsOwnProps['onChange'] = (_event, newValue) => {
    setValue(newValue);
  };

  const tabs = [
    {
      label: t('general-information'),
      content: (
        <GeneralInfoContextProvider>
          <GeneralInfo />
        </GeneralInfoContextProvider>
      ),
      icon: <IdCard />,
    },
    { label: t('trades'), content: <Trades id={user?.id} />, icon: <Repeat /> },
    { label: t('transactions'), content: <Transactions />, icon: <ArrowRightLeft /> },
    { label: t('wallet'), content: <Wallet id={user?.id} />, icon: <WalletIcon /> },
    { label: t('referrals'), content: <Referral id={user?.id} />, icon: <Users /> },
    { label: t('bank-accounts'), content: <BankAccounts />, icon: <CreditCard /> },
    { label: t('activities'), content: <Events />, icon: <SquareActivity /> },
  ];

  return (
    <>
      <CustomBreadcrumbs
        links={[{ name: t('users'), href: paths.users.root }, { name: user?.fullName || '-' }]}
        sx={{ mb: 3 }}
      />
      <Stack
        direction="column"
        sx={{
          width: '100%',
          rowGap: 3,
        }}
      >
        <Paper sx={{ p: 3 }}>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Stack
              direction="column"
              sx={{
                gap: 0.5,
              }}
            >
              <Typography variant="h5">{user?.fullName}</Typography>
              <Typography variant="caption" sx={{ direction: 'rtl', textAlign: 'left' }}>
                {user?.phone}
              </Typography>
            </Stack>
            <Tooltip title={t('copy-uuid')}>
              <Chip
                variant="soft"
                color="info"
                label={t('uuid')}
                clickable
                component="div"
                onClick={() => user?.id && handleCopy(user?.id)}
                icon={<Copy size={15} color={theme.palette.info.main} />}
              />
            </Tooltip>
          </Stack>
        </Paper>
        <Box sx={{ width: '100%' }}>
          <Tabs
            value={value}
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
                icon={item.icon}
                {...a11yProps(index)}
              />
            ))}
          </Tabs>
          {user && tabs[value].content}
        </Box>
      </Stack>
    </>
  );
};

export default User;
