import type { TabsOwnProps } from '@mui/material';
import type { MappedUser } from 'src/domains/users/mappers/user.mapper';

import { type FC, useState } from 'react';
import {
  Copy,
  Users,
  IdCard,
  Repeat,
  CreditCard,
  ArrowRightLeft,
  SquareActivity,
  Wallet as WalletIcon,
} from 'lucide-react';

import {
  Box,
  Tab,
  Chip,
  Tabs,
  Paper,
  Stack,
  Tooltip,
  useTheme,
  Typography,
  useMediaQuery,
} from '@mui/material';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { Trades } from './components/trades';
import { Wallet } from './components/wallet';
import { Referral } from './components/referral';
import { Activities } from './components/activities';
import { GeneralInfo } from './components/general-info';
import { Transactions } from './components/transactions';
import { BankAccounts } from './components/bank-accounts';

const user: MappedUser | undefined = {
  id: '1',
  fullName: 'محمد مکی علمداری',
  mobile: '09120000000',
  nationalCode: 'nationalCode',
  level: 'ZEROTH',
  status: 'ACTIVE',
  email: 'email',
  emailVerification: 'APPROVED',
  registeredAt: 'registeredAt',
  firstName: 'firstName',
  lastName: 'lastName',
  birthdate: 'birthdate',
  postalCode: 'postalCode',
  address: 'address',
  gender: 'MALE',
  userType: 'SYSTEM',
  isDeleted: false,
  updatedAt: 'updatedAt',
  created_by_admin: 'created_by_admin',
  updated_by_admin: 'updated_by_admin',
  twoFactor: 'ACTIVE',
};

const User: FC = () => {
  const [value, setValue] = useState(0);

  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  // const { id } = useParams();
  // const { data: user } = useUser(id);

  // console.log('user: ', user);

  const handleCopy = (text: string) => {
    try {
      navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  // TODO: need to connect into API
  // const downloadTableHandler = () => {
  //   console.log('download btn clicked');
  // };

  function a11yProps(index: number) {
    return {
      id: `full-width-tab-${index}`,
      'aria-controls': `full-width-tabpanel-${index}`,
    };
  }

  const handleChange: TabsOwnProps['onChange'] = (event, newValue) => {
    setValue(newValue);
  };

  const tabs = [
    { label: t('general-information'), content: <GeneralInfo user={user} />, icon: <IdCard /> },
    { label: t('trades'), content: <Trades />, icon: <Repeat /> },
    { label: t('transactions'), content: <Transactions />, icon: <ArrowRightLeft /> },
    { label: t('wallet'), content: <Wallet />, icon: <WalletIcon /> },
    { label: t('referrals'), content: <Referral />, icon: <Users /> },
    { label: t('bank-accounts'), content: <BankAccounts />, icon: <CreditCard /> },
    { label: t('activities'), content: <Activities />, icon: <SquareActivity /> },
  ];

  return (
    <>
      <CustomBreadcrumbs
        links={[{ name: t('users'), href: paths.users.root }, { name: user?.fullName }]}
        sx={{ mb: 3 }}
      />
      <Stack direction="column" width="100%" rowGap={3}>
        <Paper sx={{ p: 3 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="column" gap={0.5}>
              <Typography variant="h5">{user.fullName}</Typography>
              <Typography variant="caption">{user.mobile}</Typography>
            </Stack>
            <Tooltip title={t('copy-uuid')}>
              <Chip
                variant="soft"
                color="info"
                label="UUID"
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
            aria-label="scrollable tabs"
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
          {tabs[value].content}
        </Box>
      </Stack>
    </>
  );
};

export default User;
