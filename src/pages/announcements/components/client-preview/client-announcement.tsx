import type { FC, ReactNode } from 'react';
import type { ClientScheme } from './client-tokens';

import { X } from 'lucide-react';

import { Box } from '@mui/material';

import { SafeMarkdown } from '../editor/safe-markdown';
import { AnnouncementIcon } from '../editor/announcement-icon';
import {
  CLIENT_FONT,
  clientTone,
  CLIENT_TOKENS,
  clientAlertTone,
  CLIENT_DIALOG_SHADOW,
} from './client-tokens';

// ----------------------------------------------------------------------
// The announcement drawn the way the user panel draws it: inline alert,
// centered dialog (≥ 640px) or bottom drawer (< 640px). Pure presentation, in
// the panel's own tokens and px sizes — nothing here reads the admin theme.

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

const Body: FC<{ markdown: string; empty: string; color: string; center?: boolean }> = ({
  markdown,
  empty,
  color,
  center,
}) =>
  markdown.trim() ? (
    <SafeMarkdown
      markdown={markdown}
      sx={{
        font: 'inherit',
        fontSize: 12,
        lineHeight: '20px',
        fontWeight: 500,
        color,
        textAlign: center ? 'center' : 'start',
        '& ul, & ol': { m: 0, paddingInlineStart: '18px', textAlign: 'start' },
      }}
    />
  ) : (
    <Box sx={{ fontSize: 12, lineHeight: '20px', color, opacity: 0.6, fontStyle: 'italic' }}>
      {empty}
    </Box>
  );

const ClientButton: FC<{
  styleType: string;
  promo: boolean;
  scheme: ClientScheme;
  children: ReactNode;
}> = ({ styleType, promo, scheme, children }) => {
  const tk = CLIENT_TOKENS[scheme];
  const look =
    styleType === 'TEXT'
      ? { bgcolor: 'transparent', color: 'inherit', textDecoration: 'underline', px: '4px' }
      : styleType === 'SECONDARY'
        ? { bgcolor: tk.background, color: tk.foreground, border: `1px solid ${tk.border}` }
        : promo
          ? { bgcolor: 'rgba(255, 92, 0, 0.2)', color: '#ff5c00' }
          : { bgcolor: tk.primary, color: tk.primaryForeground };

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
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

/** The panel's `AnnouncementMarkdown`, which keeps a single line break folded. */
const alertMarkdownSx = {
  font: 'inherit',
  fontSize: 12,
  lineHeight: '16px',
  fontWeight: 400,
  color: 'inherit',
  textAlign: 'inherit',
  '& p, & li': { whiteSpace: 'normal' },
  '& > * + *': { mt: '8px' },
  '& ul, & ol': { paddingInlineStart: '20px' },
  '& a': { fontWeight: 500, textUnderlineOffset: '4px' },
};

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
  const iconKey = content.iconKey?.trim().toUpperCase();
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
        textAlign: 'right',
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
          <Box dir="auto" sx={{ unicodeBidi: 'isolate' }}>
            <SafeMarkdown markdown={content.description} sx={alertMarkdownSx} />
          </Box>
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

/**
 * `VpnAlert` layout: picture (or the chosen icon), centered title + text, 56px
 * buttons — side by side in the dialog, stacked in the drawer.
 */
const ModalBody: FC<Props & { stackButtons: boolean }> = ({
  content,
  scheme,
  labels,
  stackButtons,
}) => {
  const tk = CLIENT_TOKENS[scheme];
  const tone = clientTone(scheme, content.variant);
  const hasVisual = !!content.imageUrl || !!content.iconKey;
  // With nothing above the title, keep it clear of the dialog's close icon.
  const clearClose = !hasVisual && content.dismissible && !stackButtons;

  return (
    <>
      {content.imageUrl ? (
        <Box
          component="img"
          src={content.imageUrl}
          alt={content.imageAlt}
          width={408}
          height={148}
          sx={{
            display: 'block',
            width: '100%',
            height: 'auto',
            minHeight: 148,
            maxHeight: 240,
            objectFit: 'cover',
            borderRadius: '8px',
            border: `1px solid ${tk.border}`,
            bgcolor: tk.muted,
          }}
        />
      ) : content.iconKey ? (
        <Box
          sx={{
            mx: 'auto',
            width: 64,
            height: 64,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            bgcolor: tone.bg,
            border: `1px solid ${tone.border}`,
            color: tone.icon,
          }}
        >
          <AnnouncementIcon iconKey={content.iconKey} size={28} />
        </Box>
      ) : null}

      <Box
        sx={{
          mt: hasVisual ? '20px' : 0,
          px: clearClose ? '32px' : 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '4px',
          textAlign: 'center',
        }}
      >
        {content.title && (
          <Box
            component="h2"
            sx={{
              m: 0,
              fontSize: 20,
              lineHeight: '28px',
              fontWeight: 700,
              letterSpacing: '-0.01em',
              color: tk.foreground,
              textWrap: 'balance',
            }}
          >
            {content.title}
          </Box>
        )}
        <Body
          markdown={content.description}
          empty={labels.emptyBody}
          color={tk.mutedForeground}
          center
        />
      </Box>

      {content.actions.length > 0 && (
        <Box
          sx={{
            mt: '24px',
            display: 'flex',
            flexDirection: stackButtons ? 'column' : 'row',
            gap: '8px',
            '& > *': stackButtons ? { width: '100%' } : { flex: '1 1 0', minWidth: 0 },
          }}
        >
          {content.actions.map((action, i) => (
            <ClientButton
              key={i}
              scheme={scheme}
              styleType={action.style_type}
              promo={content.variant === 'PROMO'}
            >
              {action.label || labels.button}
            </ClientButton>
          ))}
        </Box>
      )}
    </>
  );
};

/** The centered dialog: `max-w-md p-5 rounded-3xl border shadow-lg`. */
export const ClientDialog: FC<Props> = (props) => {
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
        width: '100%',
        maxWidth: 448,
        p: '20px',
        borderRadius: '24px',
        border: `1px solid ${tk.border}`,
        bgcolor: tk.background,
        color: tk.foreground,
        boxShadow: CLIENT_DIALOG_SHADOW,
      }}
    >
      {props.content.dismissible && (
        <Box sx={{ position: 'absolute', top: '20px', insetInlineEnd: '20px', zIndex: 1 }}>
          <CloseGlyph color={tk.mutedForeground} size={24} label={props.labels.close} />
        </Box>
      )}
      <ModalBody {...props} stackButtons={false} />
    </Box>
  );
};

/** The mobile bottom drawer (vaul): `rounded-t-3xl`, 24×4 handle, safe-area padding. */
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
        width: '100%',
        maxHeight: '85%',
        overflowY: 'auto',
        borderTopLeftRadius: '24px',
        borderTopRightRadius: '24px',
        border: `1px solid ${tk.border}`,
        borderBottom: 0,
        bgcolor: tk.background,
        color: tk.foreground,
      }}
    >
      <Box sx={{ p: '16px', display: 'flex', justifyContent: 'center' }}>
        <Box
          sx={{
            width: 24,
            height: 4,
            borderRadius: '9999px',
            bgcolor: tk.mutedForeground,
            opacity: props.content.dismissible ? 1 : 0,
          }}
        />
      </Box>
      <Box sx={{ px: '16px', pb: '32px' }}>
        <ModalBody {...props} stackButtons />
      </Box>
    </Box>
  );
};
