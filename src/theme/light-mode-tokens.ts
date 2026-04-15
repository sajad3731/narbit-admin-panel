import type { ColorSchemeOptionsExtended } from './types';

export const lightSchemeOverrides: ColorSchemeOptionsExtended = {
  palette: {
    text: {
      primary: '#1C252E',
      secondary: '#637381',
      disabled: '#919EAB',
    },
    action: {
      active: '#637381',
      hover: 'rgba(145,158,171,0.08)',
      selected: 'rgba(145,158,171,0.16)',
      focus: 'rgba(145,158,171,0.24)',
      disabled: 'rgba(145,158,171,0.80)',
      disabledBackground: 'rgba(145,158,171,0.24)',
      hoverOpacity: 0.08,
      disabledOpacity: 0.48,
    },
    background: {
      default: '#FAFAFA',
      paper: '#FFFFFF',
    },
    divider: 'rgba(145,158,171,0.2)',
  },
};

import type { Theme, Components } from '@mui/material/styles';

export const lightComponentOverrides: Components<Theme> = {
  MuiTooltip: {
    styleOverrides: {
      tooltip: {
        backgroundColor: '#1C252E',
        color: '#FFFFFF',
      },
    },
  },
  MuiBackdrop: {
    styleOverrides: {
      root: {
        backgroundColor: 'rgba(22,28,36,0.48)',
      },
    },
  },
};
