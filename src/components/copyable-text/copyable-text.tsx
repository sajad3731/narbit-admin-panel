import type { FC, MouseEventHandler } from 'react';
import type { CopyableTextProps } from './types';

import { useTranslate } from 'src/locales';

import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { toast } from 'src/components/snackbar';

export const CopyableText: FC<CopyableTextProps> = ({
  text,
  copyableText,
  tooltip = true,
  children,
  typographyProps,
}) => {
  const { t: m } = useTranslate('messages');

  const handleCopy: MouseEventHandler<HTMLDivElement> = async (event) => {
    event.stopPropagation();
    event.preventDefault();
    const finalText = copyableText ?? text;
    if (!finalText) return;
    try {
      if (typeof finalText === 'number') {
        await navigator.clipboard.writeText(finalText.toString());
      } else {
        await navigator.clipboard.writeText(finalText);
      }

      toast.success(m('common.copy-success'));
    } catch (err) {
      console.error('Failed to copy: ', err);
      toast.error(m('common.copy-failed'));
    }
  };

  if (children) {
    return (
      <Box component="div" onClick={handleCopy} sx={{ cursor: 'pointer' }}>
        {children}
      </Box>
    );
  }

  if (!text) return <Typography {...typographyProps}>-</Typography>;

  const renderCopyableText = () => (
    <Box component="div" onClick={handleCopy} sx={{ cursor: 'pointer' }}>
      <Typography
        variant="body2"
        noWrap
        {...typographyProps}
        sx={[
          {
            maxWidth: tooltip ? 60 : undefined,
          },
          ...(typographyProps?.sx
            ? Array.isArray(typographyProps.sx)
              ? typographyProps.sx
              : [typographyProps.sx]
            : []),
        ]}
      >
        {text}
      </Typography>
    </Box>
  );

  if (tooltip) {
    return (
      <Tooltip title={text} className="ss02">
        {renderCopyableText()}
      </Tooltip>
    );
  } else {
    return <>{renderCopyableText()}</>;
  }
};
