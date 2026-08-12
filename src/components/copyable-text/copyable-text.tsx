import type { FC, MouseEventHandler } from 'react';
import type { CopyableTextProps } from './types';

import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';

export const CopyableText: FC<CopyableTextProps> = ({
  text,
  copyableText,
  tooltip = true,
  children,
  typographyProps,
}) => {
  const { copy } = useCopyToClipboard();

  const handleCopy: MouseEventHandler<HTMLDivElement> = (event) => {
    event.stopPropagation();
    event.preventDefault();
    void copy(copyableText ?? text);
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
