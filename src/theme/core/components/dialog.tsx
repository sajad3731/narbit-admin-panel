import type { Components, Theme } from '@mui/material/styles';

// ----------------------------------------------------------------------

const MuiDialog: Components<Theme>['MuiDialog'] = {
  // ▼▼▼▼▼▼▼▼ ⚙️ PROPS ▼▼▼▼▼▼▼▼
  defaultProps: {
    slotProps: {
      paper: {
        sx: {
          width: { xs: '90%', sm: 480 },
        },
      },
      backdrop: {
        sx: {
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
        },
      },
    },
  },
  // ▼▼▼▼▼▼▼▼ 🎨 STYLE ▼▼▼▼▼▼▼▼
  styleOverrides: {
    paper: {
      minWidth: 300,
      // Anchors the close button that our `Dialog` wrapper renders.
      position: 'relative',
      variants: [
        {
          props: (props) => !props.fullScreen,
          style: ({ theme }) => ({
            margin: theme.spacing(2),
            boxShadow: theme.vars.customShadows.dialog,
            borderRadius: Number(theme.shape.borderRadius) * 2,
          }),
        },
        {
          // A dialog that asks for room (`fullWidth` with `maxWidth` of `md` or wider) gets
          // it: the paper fills the viewport up to that `maxWidth`. Without this the default
          // 480px above wins, because `sx` outranks MUI's own `fullWidth` rule, and wide
          // content (tables, editors, two-column forms) is squeezed. `&&` is what lets this
          // outrank the default `sx` in turn. `xs` and `sm` dialogs keep the 480px they were
          // laid out for; one that needs more says `maxWidth="md"`.
          props: (props) =>
            !!props.fullWidth &&
            !props.fullScreen &&
            (props.maxWidth === 'md' || props.maxWidth === 'lg' || props.maxWidth === 'xl'),
          style: ({ theme }) => ({
            '&&': { width: `calc(100% - ${theme.spacing(4)})` },
          }),
        },
      ],
    },
  },
};

const MuiDialogTitle: Components<Theme>['MuiDialogTitle'] = {
  // ▼▼▼▼▼▼▼▼ 🎨 STYLE ▼▼▼▼▼▼▼▼
  styleOverrides: {
    root: ({ theme }) => ({
      padding: theme.spacing(3),
      // Keeps long titles clear of the close button.
      // paddingRight: theme.spacing(6),
      fontSize: 20,
    }),
  },
};

const MuiDialogContent: Components<Theme>['MuiDialogContent'] = {
  // ▼▼▼▼▼▼▼▼ 🎨 STYLE ▼▼▼▼▼▼▼▼
  styleOverrides: {
    root: ({ theme }) => ({
      padding: theme.spacing(0, 3),
    }),
    dividers: ({ theme }) => ({
      borderTop: 0,
      borderBottomStyle: 'dashed',
      paddingBottom: theme.spacing(3),
    }),
  },
};

const MuiDialogActions: Components<Theme>['MuiDialogActions'] = {
  // ▼▼▼▼▼▼▼▼ ⚙️ PROPS ▼▼▼▼▼▼▼▼
  defaultProps: {
    disableSpacing: true,
  },
  // ▼▼▼▼▼▼▼▼ 🎨 STYLE ▼▼▼▼▼▼▼▼
  styleOverrides: {
    root: ({ theme }) => ({
      padding: theme.spacing(3),
      '& > :not(:first-of-type)': {
        marginLeft: theme.spacing(1.5),
      },
    }),
  },
};

/* **********************************************************************
 * 🚀 Export
 * **********************************************************************/
export const dialog: Components<Theme> = {
  MuiDialog,
  MuiDialogTitle,
  MuiDialogContent,
  MuiDialogActions,
};
