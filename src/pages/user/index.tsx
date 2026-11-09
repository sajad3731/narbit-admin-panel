import type { TabsOwnProps } from '@mui/material';

import {
  ArrowRightLeft,
  Copy,
  CreditCard,
  Gift,
  IdCard,
  Repeat,
  SquareActivity,
  Users,
  Wallet as WalletIcon,
} from 'lucide-react';
import { type FC, useEffect } from 'react';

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

import { PERM } from '@/auth/permissions.generated';

import { useUser } from '@/domains/user/hooks/useUser';
import { useTranslate } from '@/locales';

import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useGuardedTabs } from '@/hooks/use-guarded-tabs';
import { useTabParam } from '@/hooks/use-tab-param';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { EmptyContent } from '@/components/empty-content';

import { DEFAULT_USER_TAB, USER_TAB } from './constants';

import { BankAccounts } from './components/bank-accounts';
import { Events } from './components/events';
import { GeneralInfo } from './components/general-info';
import { GiftCardOrders } from './components/gift-card-orders';
import { GeneralInfoContextProvider } from './components/general-info/components/context';
import { Referral } from './components/referral';
import { Trades } from './components/trades';
import { TRADES_PARAM_KEYS, TRADES_PERMS } from './components/trades/constants';
import { Transactions } from './components/transactions';
import { TRANSACTIONS_PARAM_KEYS, TRANSACTIONS_PERMS } from './components/transactions/constants';
import { Wallet } from './components/wallet';

/** The nested tabs' own keys — dropped whenever the page's tab changes. */
const NESTED_TAB_KEYS = [...TRANSACTIONS_PARAM_KEYS, ...TRADES_PARAM_KEYS];

const User: FC = () => {
  // The tab is read from `?tab=` so the page can be opened straight onto one
  // from outside, and so a reload lands back on the tab that was being read.
  // Leaving a tab drops the nested tabs' own levels with it, so they never
  // linger in the address of another tab.
  const [tab, setTab] = useTabParam(DEFAULT_USER_TAB, 'tab', NESTED_TAB_KEYS);

  const { t } = useTranslate('common');
  const { copy } = useCopyToClipboard();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { id } = useParams();
  const { data: user } = useUser(id);

  function a11yProps(value: string) {
    return {
      id: `full-width-tab-${value}`,
      'aria-controls': `full-width-tabpanel-${value}`,
    };
  }

  const handleChange: TabsOwnProps['onChange'] = (_event, newValue: string) => {
    setTab(newValue);
  };

  // Each tab names the endpoint its panel reads, so a role opens the user page
  // with exactly the tabs it may fetch — the ones it may not are the only thing
  // missing, never the page itself.
  const allTabs = [
    {
      value: USER_TAB.GENERAL_INFO,
      label: t('general-information'),
      content: (
        <GeneralInfoContextProvider>
          <GeneralInfo />
        </GeneralInfoContextProvider>
      ),
      icon: <IdCard />,
      perm: PERM.userGetUser,
    },
    {
      value: USER_TAB.TRADES,
      label: t('trades'),
      content: <Trades id={user?.id} phone={user?.phone} />,
      icon: <Repeat />,
      anyOf: TRADES_PERMS,
    },
    {
      value: USER_TAB.TRANSACTIONS,
      label: t('transactions.root'),
      content: <Transactions />,
      icon: <ArrowRightLeft />,
      anyOf: TRANSACTIONS_PERMS,
    },
    {
      value: USER_TAB.WALLET,
      label: t('wallet'),
      content: <Wallet id={user?.id} />,
      icon: <WalletIcon />,
      perm: PERM.ledgerSearchUserAccounts,
    },
    {
      value: USER_TAB.REFERRALS,
      label: t('referrals'),
      content: <Referral id={user?.id} />,
      icon: <Users />,
      anyOf: [
        PERM.userGetUserReferralSummary,
        PERM.userSearchUserReferrals,
        PERM.userSearchUserReferralConfigs,
      ],
    },
    {
      value: USER_TAB.BANK_ACCOUNTS,
      label: t('bank-accounts'),
      content: <BankAccounts />,
      icon: <CreditCard />,
      perm: PERM.userSearchBankAccounts,
    },
    {
      value: USER_TAB.GIFT_CARD_ORDERS,
      label: t('gift-card.user-orders.tab'),
      content: <GiftCardOrders />,
      icon: <Gift />,
      perm: PERM.cardServiceSearchCardServiceQueue,
    },
    {
      value: USER_TAB.ACTIVITIES,
      label: t('activities'),
      content: <Events />,
      icon: <SquareActivity />,
      perm: PERM.userSearchUserEvents,
    },
  ];

  const { tabs, activeTab } = useGuardedTabs(allTabs, tab);

  // A chip only for a value the user actually has — a missing national code
  // has nothing to copy.
  const copyChips = [
    { key: 'phone', tooltip: t('copy-phone-number'), label: user?.phone, value: user?.phone },
    {
      key: 'national-code',
      tooltip: t('copy-national-code'),
      label: user?.nationalCode,
      value: user?.nationalCode,
    },
    { key: 'uuid', tooltip: t('copy-uuid'), label: t('uuid'), value: user?.id },
  ].filter(({ value }) => value && value !== '-');

  // A URL may name a tab this role cannot read, or none at all; `useGuardedTabs`
  // then falls back to the first tab that survived. Write that resolution back
  // so the address bar never claims a tab other than the one on screen, and a
  // link copied from here opens the same thing for whoever receives it.
  useEffect(() => {
    if (activeTab && activeTab !== tab) setTab(activeTab);
  }, [activeTab, tab, setTab]);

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
            direction={{ xs: 'column', sm: 'row' }}
            sx={{
              alignItems: { xs: 'start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Typography variant="h5">{user?.fullName}</Typography>
            <Stack direction="row" className="ss02" sx={{ flexWrap: 'wrap', gap: 1 }}>
              {copyChips.map(({ key, tooltip, label, value }) => (
                <Tooltip key={key} title={tooltip}>
                  <Chip
                    variant="soft"
                    color="info"
                    label={label}
                    clickable
                    component="div"
                    onClick={() => void copy(value)}
                    icon={<Copy size={15} color={theme.palette.info.main} />}
                    sx={{ direction: 'ltr' }}
                  />
                </Tooltip>
              ))}
            </Stack>
          </Stack>
        </Paper>
        <Box sx={{ width: '100%' }}>
          <Tabs
            value={activeTab ?? false}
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
            {tabs.map((item) => (
              <Tab
                key={item.value}
                value={item.value}
                label={item.label}
                sx={{ fontFamily: 'inherit' }}
                icon={item.icon}
                {...a11yProps(item.value)}
              />
            ))}
          </Tabs>
          {!activeTab && <EmptyContent title="no-access-section" />}
          {user && tabs.find(({ value }) => value === activeTab)?.content}
        </Box>
      </Stack>
    </>
  );
};

export default User;
