import type { ThemeOptions } from './types';

import { varAlpha, hexToRgbChannel, createPaletteChannel } from 'minimal-shared/utils';

import { themeConfig } from './theme-config';

const { grey } = themeConfig.palette;
const primary = createPaletteChannel(themeConfig.palette.primary);

const paletteExtensions = {
  action: {
    hover: varAlpha(hexToRgbChannel(grey[500]), 0.08),
    selected: varAlpha(hexToRgbChannel(grey[500]), 0.16),
    focus: varAlpha(hexToRgbChannel(grey[500]), 0.24),
    disabled: varAlpha(hexToRgbChannel(grey[500]), 0.8),
    disabledBackground: varAlpha(hexToRgbChannel(grey[500]), 0.24),
  },
  shadow: {
    8: varAlpha(hexToRgbChannel(grey[500]), 0.08),
    12: varAlpha(hexToRgbChannel(grey[500]), 0.12),
    16: varAlpha(hexToRgbChannel(grey[500]), 0.16),
    20: varAlpha(hexToRgbChannel(grey[500]), 0.2),
    24: varAlpha(hexToRgbChannel(grey[500]), 0.24),
    48: varAlpha(hexToRgbChannel(grey[500]), 0.48),
  },
  components: {
    divider: grey[200],
    backdrop: varAlpha(grey[900], 0.48),
    avatar: {
      color: grey[500],
      bgcolor: grey[300],
    },
    input: {
      filled: varAlpha(hexToRgbChannel(grey[500]), 0.08),
      underline: varAlpha(hexToRgbChannel(grey[500]), 0.32),
      outlined: varAlpha(hexToRgbChannel(grey[500]), 0.2),
    },
    slider: {
      marksColor: varAlpha(hexToRgbChannel(grey[500]), 0.48),
      railBgcolor: varAlpha(hexToRgbChannel(grey[500]), 0.12),
    },
    table: {
      rowHover: varAlpha(hexToRgbChannel(grey[500]), 0.08),
      rowSelected: varAlpha(primary.mainChannel, 0.08),
      border: grey[200],
    },
    paper: {
      outlined: varAlpha(hexToRgbChannel(grey[500]), 0.16),
      bgPaperBlur: varAlpha('#FFFFFF', 0.9),
      bgDefaultBlur: varAlpha('#FFFFFF', 0.9),
    },
    button: {
      outlined: varAlpha(hexToRgbChannel(grey[500]), 0.32),
    },
    tooltip: {
      color: '#FFFFFF',
      bgcolor: grey[800],
    },
  },
  shape: {
    filled: {
      default: {
        color: grey[900],
        bgcolor: grey[200],
        hoverBgcolor: '#FFFFFF',
      },
      inherit: {
        color: '#FFFFFF',
        bgcolor: grey[900],
        hover: primary.dark,
      },
    },
    soft: {
      inherit: {
        bgcolor: varAlpha(hexToRgbChannel(grey[500]), 0.16),
        hoverBgcolor: varAlpha(hexToRgbChannel(grey[500]), 0.32),
      },
    },
  },
};

export const themeOverrides: ThemeOptions = {
  colorSchemes: {
    light: {
      palette: {
        primary: createPaletteChannel({
          lighter: '#E4DCFD',
          light: '#A996F8',
          main: '#6950E8',
          dark: '#3828A7',
          darker: '#180F6F',
          contrastText: '#FFFFFF',
        }),
        ...paletteExtensions, // اضافه کردن extensions
        shadow: {
          '8%': varAlpha(hexToRgbChannel(grey[500]), 0.08),
          '12%': varAlpha(hexToRgbChannel(grey[500]), 0.12),
          '16%': varAlpha(hexToRgbChannel(grey[500]), 0.16),
          '20%': varAlpha(hexToRgbChannel(grey[500]), 0.2),
          '24%': varAlpha(hexToRgbChannel(grey[500]), 0.24),
          '48%': varAlpha(hexToRgbChannel(grey[500]), 0.48),
        },

        components: {
          divider: varAlpha(hexToRgbChannel(grey[500]), 0.2),
          backdrop: 'rgba(22, 28, 36, 0.48)',
          avatar: {
            color: grey[600],
            bgcolor: grey[300],
          },
          input: {
            filled: varAlpha(hexToRgbChannel(grey[500]), 0.08),
            underline: varAlpha(hexToRgbChannel(grey[500]), 0.32),
            outlined: varAlpha(hexToRgbChannel(grey[500]), 0.2),
          },
          slider: {
            'marks-color': varAlpha(hexToRgbChannel(grey[500]), 0.48),
            'rail-bgcolor': varAlpha(hexToRgbChannel(grey[500]), 0.12),
          },
          table: {
            'row-hover': varAlpha(hexToRgbChannel(grey[500]), 0.04), // action.hover
            'row-selected': varAlpha(primary.main, 0.08),
            border: varAlpha(hexToRgbChannel(grey[500]), 0.2), // همان divider
          },
          paper: {
            outlined: varAlpha(hexToRgbChannel(grey[500]), 0.16),
            'bg-paper-blur': 'rgba(255, 255, 255, 0.9)',
            'bg-default-blur': 'rgba(255, 255, 255, 0.9)',
          },
          button: {
            outlined: varAlpha(hexToRgbChannel(grey[500]), 0.32),
          },
          tooltip: {
            color: '#FFFFFF',
            bgcolor: grey[800],
          },
        },
      },
    },
    dark: {
      palette: {
        primary: createPaletteChannel({
          lighter: '#E4DCFD',
          light: '#A996F8',
          main: '#6950E8',
          dark: '#3828A7',
          darker: '#180F6F',
          contrastText: '#FFFFFF',
        }),
        // برای dark mode هم می‌تونی یه نسخه جداگانه بسازی
      },
    },
  },
};
