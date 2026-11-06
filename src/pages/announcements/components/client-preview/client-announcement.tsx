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

const Body: FC<{
  markdown: string;
  empty: string;
  color: string;
  center?: boolean;
  /** The alert's `text-xs/normal` instead of the dialog's 12/20 medium. */
  dense?: boolean;
}> = ({ markdown, empty, color, center, dense }) => {
  const lineHeight = dense ? '16px' : '20px';

  return markdown.trim() ? (
    <SafeMarkdown
      markdown={markdown}
      sx={{
        font: 'inherit',
        fontSize: 12,
        lineHeight,
        fontWeight: dense ? 400 : 500,
        color,
        textAlign: center ? 'center' : 'start',
        '& ul, & ol': { m: 0, paddingInlineStart: '18px', textAlign: 'start' },
      }}
    />
  ) : (
    <Box sx={{ fontSize: 12, lineHeight, color, opacity: 0.6, fontStyle: 'italic' }}>{empty}</Box>
  );
};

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

/** 32px button filled with 16% of the alert's colour; `TEXT` stays a plain link. */
const AlertAction: FC<{ styleType: string; children: ReactNode }> = ({ styleType, children }) => (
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
      ...(styleType === 'TEXT'
        ? { px: '4px', textDecoration: 'underline', textUnderlineOffset: '4px' }
        : { bgcolor: 'color-mix(in srgb, currentColor 16%, transparent)' }),
    }}
  >
    {children}
  </Box>
);

/** The Library's `Alert-RTL`: borderless tint, one colour, action and close at the end. */
export const ClientAlert: FC<Props> = ({ content, scheme, labels }) => {
  const tone = clientAlertTone(scheme, content.variant);

  return (
    <Box
      dir="rtl"
      lang="fa"
      className="ss02"
      sx={{
        fontFamily: CLIENT_FONT,
        width: '100%',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        p: '16px',
        borderRadius: '8px',
        bgcolor: tone.bg,
        color: tone.fg,
        backdropFilter: 'blur(12px)',
        textAlign: 'start',
      }}
    >
      {content.iconKey && (
        <Box sx={{ display: 'flex', mt: '2px', flexShrink: 0 }}>
          <AnnouncementIcon iconKey={content.iconKey} size={16} />
        </Box>
      )}
      <Box
        sx={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}
      >
        {content.title && (
          <Box
            component="p"
            sx={{
              m: 0,
              fontSize: 14,
              lineHeight: '20px',
              fontWeight: 700,
              wordBreak: 'break-word',
            }}
          >
            {content.title}
          </Box>
        )}
        <Body markdown={content.description} empty={labels.emptyBody} color="inherit" dense />
      </Box>
      {content.actions.map((action, i) => (
        <AlertAction key={i} styleType={action.style_type}>
          {action.label || labels.button}
        </AlertAction>
      ))}
      {content.dismissible && (
        <Box
          sx={{
            flexShrink: 0,
            alignSelf: 'center',
            display: 'grid',
            placeItems: 'center',
            width: 24,
            height: 24,
            mx: '-4px',
          }}
        >
          <CloseGlyph color="currentColor" size={16} label={labels.close} />
        </Box>
      )}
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
