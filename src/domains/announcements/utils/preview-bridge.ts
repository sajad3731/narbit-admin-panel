// postMessage contract between the admin panel and the user panel's preview
// mode (spec §6). The user panel is cross-origin and runs the admin's own user
// session, so every inbound message is checked for BOTH its origin and the
// window it came from, and every outbound one names the exact target origin —
// never `'*'`, which would hand the draft to whatever page the frame ends up on.

export const PREVIEW_MESSAGE = {
  INIT: 'ANNOUNCEMENT_PREVIEW_INIT',
  READY: 'ANNOUNCEMENT_PREVIEW_READY',
  DROP: 'ANNOUNCEMENT_PREVIEW_DROP',
  ERROR: 'ANNOUNCEMENT_PREVIEW_ERROR',
} as const;

export const PREVIEW_QUERY_PARAM = 'announcement_preview';

export type PreviewInboundMessage =
  | { type: typeof PREVIEW_MESSAGE.READY }
  | { type: typeof PREVIEW_MESSAGE.DROP; anchor_key: string; placement: string }
  | { type: typeof PREVIEW_MESSAGE.ERROR; reason: string };

/** Anchor keys are owned by the user panel: kebab-case, ≤ 100 chars (spec §4.2). */
const ANCHOR_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const isValidAnchorKey = (key: string) => key.length <= 100 && ANCHOR_KEY.test(key);

/**
 * The configured user-panel origin, reduced to `scheme://host[:port]`. Only
 * https is accepted, except for a local dev server.
 */
export function normalizeOrigin(raw: string | undefined | null): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** `<origin><path>?announcement_preview=1`, keeping any query the path had. */
export function buildPreviewUrl(origin: string, path: string): string {
  const url = new URL(path, origin);
  // `new URL('//evil.example', origin)` would leave the origin — refuse it.
  if (url.origin !== origin) throw new Error('Preview path must stay on the user panel origin');
  url.searchParams.set(PREVIEW_QUERY_PARAM, '1');
  return url.toString();
}

/** Validate an inbound payload's shape; anything unexpected is dropped. */
export function parsePreviewMessage(
  data: unknown,
  allowedPlacements: readonly string[]
): PreviewInboundMessage | null {
  if (!data || typeof data !== 'object') return null;
  const msg = data as Record<string, unknown>;

  switch (msg.type) {
    case PREVIEW_MESSAGE.READY:
      return { type: PREVIEW_MESSAGE.READY };
    case PREVIEW_MESSAGE.DROP: {
      const { anchor_key: anchorKey, placement } = msg;
      if (typeof anchorKey !== 'string' || !isValidAnchorKey(anchorKey)) return null;
      if (typeof placement !== 'string' || !allowedPlacements.includes(placement)) return null;
      return { type: PREVIEW_MESSAGE.DROP, anchor_key: anchorKey, placement };
    }
    case PREVIEW_MESSAGE.ERROR:
      return {
        type: PREVIEW_MESSAGE.ERROR,
        reason: typeof msg.reason === 'string' ? msg.reason.slice(0, 500) : '',
      };
    default:
      return null;
  }
}

export interface PreviewMessageHandlerOptions {
  /** Exact origin of the user panel; `null` disables the handler. */
  expectedOrigin: string | null;
  /** The iframe's `contentWindow`, read at event time (it changes on reload). */
  getSourceWindow: () => MessageEventSource | null | undefined;
  allowedPlacements: readonly string[];
  onReady: () => void;
  onDrop: (anchorKey: string, placement: string) => void;
  onError: (reason: string) => void;
}

export function createPreviewMessageHandler(options: PreviewMessageHandlerOptions) {
  return (event: Pick<MessageEvent, 'origin' | 'source' | 'data'>) => {
    if (!options.expectedOrigin || event.origin !== options.expectedOrigin) return;

    const source = options.getSourceWindow();
    if (!source || event.source !== source) return;

    const message = parsePreviewMessage(event.data, options.allowedPlacements);
    if (!message) return;

    if (message.type === PREVIEW_MESSAGE.READY) options.onReady();
    else if (message.type === PREVIEW_MESSAGE.DROP) {
      options.onDrop(message.anchor_key, message.placement);
    } else options.onError(message.reason);
  };
}

export function postPreviewInit(
  target: Pick<Window, 'postMessage'>,
  targetOrigin: string,
  announcement: unknown
) {
  target.postMessage({ type: PREVIEW_MESSAGE.INIT, announcement }, targetOrigin);
}
