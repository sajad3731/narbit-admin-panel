import type { FC, ReactNode } from 'react';
import type { ClientScheme } from './client-tokens';

import { X } from 'lucide-react';

import { Box } from '@mui/material';

import { SafeMarkdown } from '../editor/safe-markdown';
import { AnnouncementIcon } from '../editor/announcement-icon';
import {
  CLIENT_FONT,
  CLIENT_TOKENS,
  clientAlertTone,
  clientModalIconColor,
  CLIENT_DIALOG_SHADOW,
} from './client-tokens';

// ----------------------------------------------------------------------
// The announcement drawn the way the user panel draws it: inline alert,
// centered dialog (≥ 768px) or bottom drawer (< 768px). Pure presentation, in
// the panel's own tokens and px sizes — nothing here reads the admin theme.
//
// Alignment stays logical (`start`, `insetInlineEnd`): the admin's RTL style
// plugin mirrors physical values, which turns `textAlign: 'right'` into `left`.

export type ClientAnnouncementContent = {
  type: 'ALERT' | 'MODAL';
  variant: string;
  iconKey: string | null;
  title: string;
  description: string;
  imageUrl: string | null;
  /** Empty for a decorative image. */
  imageAlt: string;
  dismissible: boolean;
  actions: { label: string; style_type: string }[];
};

type Labels = { emptyBody: string; button: string; close: string };

type Props = {
  content: ClientAnnouncementContent;
  scheme: ClientScheme;
  labels: Labels;
};

// ----------------------------------------------------------------------

const iconKeyOf = (content: ClientAnnouncementContent) => content.iconKey?.trim().toUpperCase();

/** The panel's `AnnouncementMarkdown`: single line breaks fold, `space-y-2`, `ps-5` lists. */
const markdownSx = (fontSize: number, lineHeight: string, color: string) => ({
  font: 'inherit',
  fontSize,
  lineHeight,
  fontWeight: 400,
  color,
  textAlign: 'start',
  '& p, & li': { whiteSpace: 'normal' },
  '& > * + *': { mt: '8px' },
  '& ul, & ol': { paddingInlineStart: '20px' },
  '& ul': { listStyleType: 'disc' },
  '& ol': { listStyleType: 'decimal' },
  '& a': { fontWeight: 500, textUnderlineOffset: '4px' },
});

/** The uikit `Button` at `size="lg"`: PRIMARY → default, SECONDARY → outline, TEXT → link. */
const ClientButton: FC<{
  styleType: string;
  scheme: ClientScheme;
  children: ReactNode;
}> = ({ styleType, scheme, children }) => {
  const tk = CLIENT_TOKENS[scheme];
  const look =
    styleType === 'TEXT'
      ? {
          bgcolor: 'transparent',
          color: tk.primary,
          '&:hover': { textDecoration: 'underline' },
        }
      : styleType === 'SECONDARY'
        ? { bgcolor: tk.background, color: tk.foreground, border: `1px solid ${tk.input}` }
        : { bgcolor: tk.primary, color: tk.primaryForeground };

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        boxSizing: 'border-box',
        alignItems: 'center',
        justifyContent: 'center',
        whiteSpace: 'nowrap',
        borderRadius: '8px',
        fontWeight: 500,
        textUnderlineOffset: '4px',
        height: 56,
        px: '32px',
        fontSize: 14,
        ...look,
      }}
    >
      {children}
    </Box>
  );
};

const CloseGlyph: FC<{ color: string; size: number; label: string }> = ({ color, size, label }) => (
  <Box
    component="span"
    role="img"
    aria-label={label}
    sx={{ display: 'inline-flex', color, opacity: 0.7, flexShrink: 0 }}
  >
    <X size={size} aria-hidden />
  </Box>
);

// ---------------------------------------------------------------------- Alert

const ALERT_MIX = (percent: number) => `color-mix(in srgb, currentColor ${percent}%, transparent)`;

/** 32px, filled with the alert's colour. Alerts have one look, whatever the `style_type`. */
const AlertAction: FC<{ children: ReactNode }> = ({ children }) => (
  <Box
    component="span"
    sx={{
      flexShrink: 0,
      alignSelf: 'center',
      display: 'inline-flex',
      alignItems: 'center',
      height: 32,
      px: '12px',
      borderRadius: '6px',
      fontSize: 12,
      lineHeight: '16px',
      fontWeight: 700,
      whiteSpace: 'nowrap',
      cursor: 'pointer',
      bgcolor: ALERT_MIX(16),
      transition: 'background-color 150ms',
      '&:hover': { bgcolor: ALERT_MIX(24) },
      '&:active': { bgcolor: ALERT_MIX(30) },
    }}
  >
    {children}
  </Box>
);

/** 16px icon in a 24px hit area; the icon stays on the 16px padding edge. */
const AlertClose: FC<{ label: string }> = ({ label }) => (
  <Box
    component="span"
    role="img"
    aria-label={label}
    sx={{
      flexShrink: 0,
      alignSelf: 'center',
      display: 'grid',
      placeItems: 'center',
      width: 24,
      height: 24,
      mx: '-4px',
      borderRadius: '4px',
      opacity: 0.7,
      cursor: 'pointer',
      transition: 'opacity 150ms, background-color 150ms',
      '&:hover': { opacity: 1, bgcolor: ALERT_MIX(16) },
    }}
  >
    <X size={16} aria-hidden style={{ display: 'block' }} />
  </Box>
);

/**
 * The panel's `AnnouncementAlert` on the Library's `Alert-RTL`. With a title and
 * a description the row aligns to the top and the icon drops onto the title
 * line; with only one of them everything centres.
 */
export const ClientAlert: FC<Props> = ({ content, scheme, labels }) => {
  const tone = clientAlertTone(scheme, content.variant);
  const iconKey = iconKeyOf(content);
  const hasDescription = !!content.description.trim();
  const hasBoth = !!content.title && hasDescription;
  const action = content.actions[0];

  return (
    <Box
      dir="rtl"
      lang="fa"
      className="ss02"
      sx={{
        fontFamily: CLIENT_FONT,
        width: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: hasBoth ? 'flex-start' : 'center',
        gap: '12px',
        p: '16px',
        borderRadius: '8px',
        bgcolor: tone.bg,
        color: tone.fg,
        backdropFilter: 'blur(12px)',
        textAlign: 'start',
      }}
    >
      {iconKey && (
        <Box
          component="span"
          aria-hidden
          sx={{ flexShrink: 0, display: 'flex', mt: hasBoth ? '2px' : 0 }}
        >
          <AnnouncementIcon iconKey={iconKey} size={16} />
        </Box>
      )}
      <Box
        sx={{
          flex: '1 1 0',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          overflowWrap: 'break-word',
        }}
      >
        {content.title && (
          <Box component="p" sx={{ m: 0, fontSize: 14, lineHeight: '20px', fontWeight: 700 }}>
            {content.title}
          </Box>
        )}
        {hasDescription ? (
          <SafeMarkdown
            markdown={content.description}
            sx={markdownSx(12, '16px', 'inherit')}
          />
        ) : (
          // Only while the draft has nothing to show at all; the panel has no such line.
          !content.title && (
            <Box sx={{ fontSize: 12, lineHeight: '16px', opacity: 0.6, fontStyle: 'italic' }}>
              {labels.emptyBody}
            </Box>
          )
        )}
      </Box>
      {action && <AlertAction>{action.label || labels.button}</AlertAction>}
      {content.dismissible && <AlertClose label={labels.close} />}
    </Box>
  );
};

// ---------------------------------------------------------------------- Modal

/** A modal with no working button still closes, so it can never trap the user. */
const canClose = (content: ClientAnnouncementContent) =>
  content.dismissible || content.actions.length === 0;

/** `AnnouncementImage`: a 16:9 box that letterboxes, so text in a banner stays readable. */
const ModalImage: FC<{
  content: ClientAnnouncementContent;
  scheme: ClientScheme;
  box?: { mt?: string; mx?: string; width?: string };
}> = ({ content, scheme, box }) =>
  content.imageUrl ? (
    <Box
      sx={{
        position: 'relative',
        aspectRatio: '16 / 9',
        width: '100%',
        flexShrink: 0,
        overflow: 'hidden',
        borderRadius: '16px',
        bgcolor: CLIENT_TOKENS[scheme].muted,
        ...box,
      }}
    >
      <Box
        component="img"
        src={content.imageUrl}
        alt={content.imageAlt}
        sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }}
      />
    </Box>
  ) : null;

/** Start-aligned, with the 20px icon on the title line. No title hides the icon too. */
const ModalTitle: FC<Props & { minHeight?: number }> = ({ content, scheme, minHeight }) => {
  const iconKey = iconKeyOf(content);

  return (
    <Box
      component="h2"
      sx={{
        m: 0,
        minHeight,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: 18,
        lineHeight: 1,
        fontWeight: 600,
        letterSpacing: '-0.025em',
        color: CLIENT_TOKENS[scheme].foreground,
        textAlign: 'start',
      }}
    >
      {content.title && iconKey && (
        <Box
          component="span"
          aria-hidden
          sx={{
            flexShrink: 0,
            display: 'flex',
            color: clientModalIconColor(scheme, content.variant),
          }}
        >
          <AnnouncementIcon iconKey={iconKey} size={20} />
        </Box>
      )}
      {content.title}
    </Box>
  );
};

/** The description, then 56px buttons: side by side in the dialog, stacked in the drawer. */
const ModalBody: FC<Props & { stackButtons: boolean }> = ({
  content,
  scheme,
  labels,
  stackButtons,
}) => {
  const tk = CLIENT_TOKENS[scheme];
  const nothingToShow = !content.title && !content.description.trim();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {nothingToShow ? (
        // Only while the draft is blank; the panel has no such line.
        <Box
          sx={{
            fontSize: 14,
            lineHeight: '28px',
            color: tk.mutedForeground,
            opacity: 0.6,
            fontStyle: 'italic',
          }}
        >
          {labels.emptyBody}
        </Box>
      ) : (
        <SafeMarkdown
          markdown={content.description}
          sx={markdownSx(14, '28px', tk.mutedForeground)}
        />
      )}

      {content.actions.length > 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: stackButtons ? 'column-reverse' : 'row',
            gap: '8px',
            '& > *': stackButtons ? { width: '100%' } : { flex: '1 1 0', minWidth: 0 },
          }}
        >
          {content.actions.map((action, i) => (
            <ClientButton key={i} scheme={scheme} styleType={action.style_type}>
              {action.label || labels.button}
            </ClientButton>
          ))}
        </Box>
      )}
    </Box>
  );
};

/** The centered dialog: uikit `DialogContent` at `max-w-md`, `p-6 gap-4 rounded-3xl`. */
export const ClientDialog: FC<Props> = (props) => {
  const tk = CLIENT_TOKENS[props.scheme];
  const closable = canClose(props.content);

  return (
    <Box
      dir="rtl"
      lang="fa"
      className="ss02"
      role="dialog"
      aria-label={props.content.title || undefined}
      sx={{
        fontFamily: CLIENT_FONT,
        position: 'relative',
        display: 'grid',
        gap: '16px',
        width: '100%',
        maxWidth: 448,
        boxSizing: 'border-box',
        p: '24px',
        borderRadius: '24px',
        border: `1px solid ${tk.border}`,
        bgcolor: tk.background,
        color: tk.foreground,
        boxShadow: CLIENT_DIALOG_SHADOW,
      }}
    >
      {closable && (
        <Box sx={{ position: 'absolute', top: '24px', insetInlineEnd: '24px', zIndex: 1 }}>
          <CloseGlyph color={tk.mutedForeground} size={24} label={props.labels.close} />
        </Box>
      )}
      {/* Top margin keeps the close icon off the image. */}
      <ModalImage
        content={props.content}
        scheme={props.scheme}
        box={closable ? { mt: '32px' } : undefined}
      />
      <ModalTitle {...props} minHeight={24} />
      <ModalBody {...props} stackButtons={false} />
    </Box>
  );
};

/** The mobile bottom drawer (vaul): `rounded-t-3xl`, 24×4 handle, close in the handle row. */
export const ClientDrawer: FC<Props> = (props) => {
  const tk = CLIENT_TOKENS[props.scheme];

  return (
    <Box
      dir="rtl"
      lang="fa"
      className="ss02"
      role="dialog"
      aria-label={props.content.title || undefined}
      sx={{
        fontFamily: CLIENT_FONT,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        maxHeight: '85%',
        borderTopLeftRadius: '24px',
        borderTopRightRadius: '24px',
        border: `1px solid ${tk.border}`,
        borderBottom: 0,
        bgcolor: tk.background,
        color: tk.foreground,
      }}
    >
      <Box sx={{ p: '16px', display: 'flex', justifyContent: 'center' }}>
        <Box sx={{ width: 24, height: 4, borderRadius: '9999px', bgcolor: tk.mutedForeground }} />
      </Box>
      {canClose(props.content) && (
        <Box sx={{ position: 'absolute', top: '8px', insetInlineEnd: '16px', zIndex: 1 }}>
          <CloseGlyph color={tk.foreground} size={24} label={props.labels.close} />
        </Box>
      )}
      <ModalImage
        content={props.content}
        scheme={props.scheme}
        box={{ mx: '16px', width: 'auto' }}
      />
      <Box sx={{ p: '16px' }}>
        <ModalTitle {...props} />
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: '16px', pb: '16px' }}>
        <ModalBody {...props} stackButtons />
      </Box>
    </Box>
  );
};
