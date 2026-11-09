import { describe, expect, it, vi } from 'vitest';

import {
  PREVIEW_MESSAGE,
  buildPreviewUrl,
  normalizeOrigin,
  postPreviewInit,
  createPreviewMessageHandler,
} from '../utils/preview-bridge';

const ORIGIN = 'https://panel.example.ir';
const PLACEMENTS = ['BEFORE', 'AFTER', 'PREPEND', 'APPEND'];

const setup = () => {
  const frame = { id: 'iframe-window' } as unknown as MessageEventSource;
  const callbacks = { onReady: vi.fn(), onDrop: vi.fn(), onError: vi.fn() };
  const handle = createPreviewMessageHandler({
    expectedOrigin: ORIGIN,
    getSourceWindow: () => frame,
    allowedPlacements: PLACEMENTS,
    ...callbacks,
  });
  return { frame, handle, ...callbacks };
};

describe('preview postMessage handler', () => {
  it('accepts READY / DROP / ERROR from the user panel frame', () => {
    const { frame, handle, onReady, onDrop, onError } = setup();

    handle({ origin: ORIGIN, source: frame, data: { type: PREVIEW_MESSAGE.READY } });
    handle({
      origin: ORIGIN,
      source: frame,
      data: { type: PREVIEW_MESSAGE.DROP, anchor_key: 'wallet-balance-card', placement: 'AFTER' },
    });
    handle({ origin: ORIGIN, source: frame, data: { type: PREVIEW_MESSAGE.ERROR, reason: 'x' } });

    expect(onReady).toHaveBeenCalledOnce();
    expect(onDrop).toHaveBeenCalledWith('wallet-balance-card', 'AFTER');
    expect(onError).toHaveBeenCalledWith('x');
  });

  it.each([
    'https://evil.example',
    'https://panel.example.ir.evil.example',
    'http://panel.example.ir',
    'https://panel.example.ir:8443',
    'null',
    '',
  ])('ignores messages from origin %j', (origin) => {
    const { frame, handle, onReady, onDrop } = setup();
    handle({ origin, source: frame, data: { type: PREVIEW_MESSAGE.READY } });
    handle({
      origin,
      source: frame,
      data: { type: PREVIEW_MESSAGE.DROP, anchor_key: 'page-top', placement: 'BEFORE' },
    });
    expect(onReady).not.toHaveBeenCalled();
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('ignores the right origin from another window (e.g. a second tab)', () => {
    const { handle, onReady } = setup();
    handle({
      origin: ORIGIN,
      source: {} as MessageEventSource,
      data: { type: PREVIEW_MESSAGE.READY },
    });
    expect(onReady).not.toHaveBeenCalled();
  });

  it('drops malformed DROP payloads', () => {
    const { frame, handle, onDrop } = setup();
    const send = (data: unknown) => handle({ origin: ORIGIN, source: frame, data });

    send({ type: PREVIEW_MESSAGE.DROP, anchor_key: 'Wallet Card', placement: 'AFTER' });
    send({ type: PREVIEW_MESSAGE.DROP, anchor_key: 'wallet', placement: 'INSIDE' });
    send({ type: PREVIEW_MESSAGE.DROP, anchor_key: '<img onerror=x>', placement: 'AFTER' });
    send('ANNOUNCEMENT_PREVIEW_DROP');
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('is inert without a configured origin', () => {
    const onReady = vi.fn();
    const handle = createPreviewMessageHandler({
      expectedOrigin: null,
      getSourceWindow: () => null,
      allowedPlacements: PLACEMENTS,
      onReady,
      onDrop: vi.fn(),
      onError: vi.fn(),
    });
    handle({ origin: ORIGIN, source: null, data: { type: PREVIEW_MESSAGE.READY } });
    expect(onReady).not.toHaveBeenCalled();
  });
});

describe('outbound messages and URLs', () => {
  it('posts INIT to the exact user-panel origin, never "*"', () => {
    const target = { postMessage: vi.fn() };
    postPreviewInit(target, ORIGIN, { announcement_uuid: 'a' });
    expect(target.postMessage).toHaveBeenCalledWith(
      { type: PREVIEW_MESSAGE.INIT, announcement: { announcement_uuid: 'a' } },
      ORIGIN
    );
  });

  it('builds the preview URL on the user-panel origin only', () => {
    expect(buildPreviewUrl(ORIGIN, '/markets/btc-usdt')).toBe(
      `${ORIGIN}/markets/btc-usdt?announcement_preview=1`
    );
    expect(() => buildPreviewUrl(ORIGIN, '//evil.example/x')).toThrow();
  });

  it('normalises the configured origin', () => {
    expect(normalizeOrigin('https://panel.example.ir/some/path')).toBe(ORIGIN);
    expect(normalizeOrigin('http://panel.example.ir')).toBeNull();
    expect(normalizeOrigin('http://localhost:3000')).toBe('http://localhost:3000');
    expect(normalizeOrigin('not a url')).toBeNull();
  });
});
