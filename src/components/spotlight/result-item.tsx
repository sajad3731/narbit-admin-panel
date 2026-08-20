import type { ListItemButtonProps } from '@mui/material/ListItemButton';

import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import ListItemText from '@mui/material/ListItemText';
import ListItemButton from '@mui/material/ListItemButton';

import { Label } from '@/components/label';

// ----------------------------------------------------------------------

type HighlightedText = { text: string; highlight: boolean }[];

type ResultItemProps = Omit<ListItemButtonProps, 'title'> & {
  group: string;
  title: HighlightedText;
  path: HighlightedText;
};

export function ResultItem({ title, path, group, selected, sx, ...other }: ResultItemProps) {
  return (
    <ListItemButton
      disableRipple
      selected={selected}
      sx={[
        (theme) => ({
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: 'transparent',
          borderBottomColor: theme.vars.palette.divider,
          '&:hover, &.Mui-selected': {
            borderRadius: 1,
            borderColor: theme.vars.palette.primary.main,
            backgroundColor: varAlpha(
              theme.vars.palette.primary.mainChannel,
              theme.vars.palette.action.hoverOpacity
            ),
          },
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <ListItemText
        primary={title.map((part, index) => (
          <Box
            key={index}
            component="span"
            sx={{ ...(part.highlight && { color: 'primary.main' }) }}
          >
            {part.text}
          </Box>
        ))}
        secondary={path.map((part, index) => (
          <Box
            key={index}
            component="span"
            sx={{
              color: 'text.secondary',
              ...(part.highlight && { color: 'primary.main', fontWeight: 'fontWeightSemiBold' }),
            }}
          >
            {part.text}
          </Box>
        ))}
        slotProps={{
          secondary: {
            noWrap: true,
            sx: { typography: 'caption', direction: 'ltr', textAlign: 'start' },
          },
        }}
      />

      <Label color="default">{group}</Label>
    </ListItemButton>
  );
}
