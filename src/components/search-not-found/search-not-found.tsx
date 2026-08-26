import type { BoxProps } from '@mui/material/Box';
import type { Theme, SxProps } from '@mui/material/styles';
import type { TypographyProps } from '@mui/material/Typography';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

type SearchNotFoundProps = BoxProps & {
  query?: string;
  sx?: SxProps<Theme>;
  slotProps?: {
    title?: TypographyProps;
    description?: TypographyProps;
  };
};

export function SearchNotFound({ query, sx, slotProps, ...other }: SearchNotFoundProps) {
  const { t } = useTranslate('common');

  if (!query) {
    return (
      <Typography variant="body2" {...slotProps?.description}>
        {t('search-not-found.enter-keywords')}
      </Typography>
    );
  }

  return (
    <Box
      sx={[
        {
          gap: 1,
          display: 'flex',
          borderRadius: 1.5,
          textAlign: 'center',
          flexDirection: 'column',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <Typography
        variant="h6"
        {...slotProps?.title}
        sx={[
          { color: 'text.primary' },
          ...(Array.isArray(slotProps?.title?.sx) ? slotProps.title.sx : [slotProps?.title?.sx]),
        ]}
      >
        {t('search-not-found.title')}
      </Typography>

      <Typography variant="body2" {...slotProps?.description}>
        {t('search-not-found.description')} &nbsp;
        <strong>{`"${query}"`}</strong>
        {/* Persian puts the verb after the term, English a full stop — hence the split. */}
        {t('search-not-found.description-suffix')}
        <br />
        {t('search-not-found.hint')}
      </Typography>
    </Box>
  );
}
