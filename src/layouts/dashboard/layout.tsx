import type { Breakpoint } from '@mui/material/styles';
import type { HeaderSectionProps, LayoutSectionProps, MainSectionProps } from '../core';
import type { NavMainProps } from './nav/types';

import { merge } from 'es-toolkit';
import { Moon, RefreshCwIcon, Sun } from 'lucide-react';
import { useBoolean } from 'minimal-shared/hooks';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton, { iconButtonClasses } from '@mui/material/IconButton';
import { useColorScheme, useTheme } from '@mui/material/styles';

import { Logo } from '@/components/logo';
import { useSettingsContext } from '@/components/settings';
import { Spotlight, SpotlightButton, SpotlightProvider } from '@/components/spotlight';

import { AccountDrawer } from '../components/account-drawer';
import { MenuButton } from '../components/menu-button';
import { HeaderSection, LayoutSection, MainSection, layoutClasses } from '../core';
import { _account } from '../nav-config-account';
import { UseNavData } from '../nav-config-main';
import { dashboardLayoutVars, dashboardNavColorVars } from './css-vars';
import { NavDesktop } from './nav/desktop';
import { NavMobile } from './nav/mobile/index';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import './refresh-data-button.css';

// ----------------------------------------------------------------------

const headerDesktopBreakpoint = 'md';

type LayoutBaseProps = Pick<LayoutSectionProps, 'sx' | 'children' | 'cssVars'>;

export type DashboardLayoutProps = LayoutBaseProps & {
  layoutQuery?: Breakpoint;
  slotProps?: {
    header?: HeaderSectionProps;
    nav?: {
      data?: NavMainProps['data'];
    };
    main?: MainSectionProps;
  };
};

export function DashboardLayout({
  sx,
  cssVars,
  children,
  slotProps,
  layoutQuery = 'xl',
}: DashboardLayoutProps) {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const settings = useSettingsContext();

  const navVars = dashboardNavColorVars(theme, settings.state.navColor, settings.state.navLayout);

  const { value: open, onFalse: onClose, onTrue: onOpen } = useBoolean();

  const { setMode, colorScheme } = useColorScheme();
  const { navData: mainNavData } = UseNavData();

  const navData = slotProps?.nav?.data ?? mainNavData;

  const isNavHorizontal = settings.state.navLayout === 'horizontal';
  const isNavVertical = settings.state.navLayout === 'vertical';

  const handleRefresh = async () => {
    if (isRefreshing) return;

    setIsRefreshing(true);

    try {
      await queryClient.invalidateQueries();
    } finally {
      setIsRefreshing(false);
    }
  };

  const renderHeader = () => {
    const headerSlotProps: HeaderSectionProps['slotProps'] = {
      container: {
        maxWidth: 'xl',
        sx: {
          ...(isNavVertical && { px: { [layoutQuery]: 5 } }),
          ...(isNavHorizontal && {
            bgcolor: 'var(--layout-nav-bg)',
            height: { [layoutQuery]: 'var(--layout-nav-horizontal-height)' },
            [`& .${iconButtonClasses.root}`]: { color: 'var(--layout-nav-text-secondary-color)' },
          }),
        },
      },
    };

    const headerSlots: HeaderSectionProps['slots'] = {
      topArea: (
        <Alert severity="info" sx={{ display: 'none', borderRadius: 0 }}>
          This is an info Alert.
        </Alert>
      ),
      bottomArea: null,
      leftArea: (
        <>
          {/** @slot Nav mobile */}
          <MenuButton
            onClick={onOpen}
            sx={{
              mr: 1,
              ml: -1,
              [theme.breakpoints.up(headerDesktopBreakpoint)]: { display: 'none' },
            }}
          />
          <NavMobile
            data={navData}
            open={open}
            onClose={onClose}
            sx={{
              display: 'inline-flex',
              [theme.breakpoints.up(headerDesktopBreakpoint)]: { display: 'none' },
            }}
          />
          {/** @slot Logo */}
          <Logo sx={{ ml: { xs: '-30px', md: 0 } }} />
          <NavDesktop
            data={navData}
            sx={{
              display: 'none',
              [theme.breakpoints.up(headerDesktopBreakpoint)]: { mr: 2.5, display: 'flex' },
            }}
          />
        </>
      ),
      rightArea: (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 2 } }}>
          {/** @slot Spotlight (⌘K / Ctrl+K) */}
          <SpotlightButton />

          <IconButton
            onClick={() => {
              setMode(colorScheme === 'light' ? 'dark' : 'light');
              settings.setState({ mode: colorScheme === 'light' ? 'dark' : 'light' });
            }}
          >
            {colorScheme === 'light' ? <Moon /> : <Sun />}
          </IconButton>

          <IconButton onClick={handleRefresh} disabled={isRefreshing} title="Refresh all data">
            <RefreshCwIcon className={`refresh-icon ${isRefreshing ? 'spinning' : ''}`} />
          </IconButton>

          {/** @slot Notifications popover */}
          {/* <NotificationsDrawer data={_notifications} /> */}

          {/** @slot Account popover */}
          <AccountDrawer data={_account} />
        </Box>
      ),
    };

    return (
      <HeaderSection
        layoutQuery={layoutQuery}
        disableElevation={isNavVertical}
        {...slotProps?.header}
        slots={{ ...headerSlots, ...slotProps?.header?.slots }}
        slotProps={merge(headerSlotProps, slotProps?.header?.slotProps ?? {})}
        sx={slotProps?.header?.sx}
      />
    );
  };

  const renderSidebar = () => null;

  const renderFooter = () => null;

  const renderMain = () => <MainSection {...slotProps?.main}>{children}</MainSection>;

  return (
    <SpotlightProvider>
      {/** @slot Spotlight dialog — mounted once, opened from anywhere */}
      <Spotlight />

      <LayoutSection
        /** **************************************
         * @Header
         *************************************** */
        headerSection={renderHeader()}
        /** **************************************
         * @Sidebar
         *************************************** */
        sidebarSection={renderSidebar()}
        /** **************************************
         * @Footer
         *************************************** */
        footerSection={renderFooter()}
        /** **************************************
         * @Styles
         *************************************** */
        cssVars={{ ...dashboardLayoutVars(theme), ...navVars.layout, ...cssVars }}
        sx={[
          {
            [`& .${layoutClasses.sidebarContainer}`]: {
              [theme.breakpoints.up(layoutQuery)]: {
                // pl: isNavMini ? 'var(--layout-nav-mini-width)' : 'var(--layout-nav-vertical-width)',
                pl: 'var(--layout-nav-vertical-width)',
                transition: theme.transitions.create(['padding-left'], {
                  easing: 'var(--layout-transition-easing)',
                  duration: 'var(--layout-transition-duration)',
                }),
              },
            },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {/* clip, not hidden, so position: sticky inside pages keeps working. */}
        <Container maxWidth="xl" sx={{ pb: 5, overflowX: 'clip' }}>
          {renderMain()}
        </Container>
      </LayoutSection>
    </SpotlightProvider>
  );
}
