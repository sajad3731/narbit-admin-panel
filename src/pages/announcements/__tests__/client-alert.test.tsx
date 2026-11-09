// @vitest-environment jsdom
import type { ClientScheme } from '../components/client-preview/client-tokens';
import type { ClientAnnouncementContent } from '../components/client-preview/client-announcement';

import { render, screen, cleanup } from '@testing-library/react';
import { it, expect, describe, afterEach } from 'vitest';

import { clientAlertTone } from '../components/client-preview/client-tokens';
import {
  ClientAlert,
  ClientDialog,
  ClientDrawer,
} from '../components/client-preview/client-announcement';

const labels = { emptyBody: 'empty body', button: 'button', close: 'close' };

const draw = (overrides: Partial<ClientAnnouncementContent> = {}, scheme: ClientScheme = 'light') =>
  render(
    <ClientAlert
      scheme={scheme}
      labels={labels}
      content={{
        type: 'ALERT',
        variant: 'INFO',
        iconKey: 'INFO',
        title: 'title',
        description: 'body',
        imageUrl: null,
        imageAlt: '',
        dismissible: false,
        actions: [],
        ...overrides,
      }}
    />
  ).container;

const rowAlignment = (root: HTMLElement) =>
  getComputedStyle(root.firstElementChild as HTMLElement).alignItems;

afterEach(cleanup);

describe('clientAlertTone', () => {
  it.each([
    ['INFO', '#2563eb'],
    ['WARNING', '#ca8a04'],
    ['ERROR', '#dc2626'],
    ['SUCCESS', '#09090b'],
    ['PROMO', '#09090b'],
    ['UNKNOWN', '#2563eb'],
    ['constructor', '#2563eb'],
  ])('maps %s to its design type', (variant, fg) => {
    expect(clientAlertTone('light', variant).fg).toBe(fg);
  });

  it('uses the dark palette', () => {
    expect(clientAlertTone('dark', 'WARNING')).toEqual({
      bg: 'rgba(234, 179, 8, 0.16)',
      fg: '#ffbe99',
    });
    expect(clientAlertTone('dark', 'PROMO')).toEqual({
      bg: 'rgba(255, 255, 255, 0.1)',
      fg: '#ffffff',
    });
  });
});

describe('ClientAlert', () => {
  it('aligns to the top only with both a title and a description', () => {
    expect(rowAlignment(draw())).toBe('flex-start');
    cleanup();
    expect(rowAlignment(draw({ description: '  \n ' }))).toBe('center');
    cleanup();
    expect(rowAlignment(draw({ title: '' }))).toBe('center');
  });

  it('treats a blank description as none', () => {
    draw({ description: '   ' });
    expect(screen.queryByText(labels.emptyBody)).toBeNull();
  });

  it('shows the draft hint only when there is nothing to show', () => {
    draw({ title: '', description: ' ' });
    expect(screen.getByText(labels.emptyBody)).toBeTruthy();
  });

  it('renders the description as markdown', () => {
    draw({ description: '**bold**' });
    expect(screen.getByText('bold').tagName).toBe('STRONG');
  });

  it('shows one action, whatever its style', () => {
    draw({
      actions: [
        { label: 'first', style_type: 'TEXT' },
        { label: 'second', style_type: 'PRIMARY' },
      ],
    });
    expect(screen.getByText('first')).toBeTruthy();
    expect(screen.queryByText('second')).toBeNull();
  });

  it('shows the close button only when dismissible', () => {
    draw();
    expect(screen.queryByLabelText(labels.close)).toBeNull();
    cleanup();
    draw({ dismissible: true });
    expect(screen.getByLabelText(labels.close)).toBeTruthy();
  });

  it.each([
    ['gift', 'lucide-gift'],
    [' Gift ', 'lucide-gift'],
    ['NOPE', 'lucide-megaphone'],
  ])('matches the icon key %j case-insensitively', (iconKey, glyph) => {
    expect(draw({ iconKey }).querySelector(`svg.${glyph}`)).not.toBeNull();
  });

  it.each([[null], [''], ['  ']])('leaves no icon slot for %j', (iconKey) => {
    expect(draw({ iconKey }).querySelector('svg')).toBeNull();
  });
});

describe('RTL text', () => {
  const modal: ClientAnnouncementContent = {
    type: 'MODAL',
    variant: 'INFO',
    iconKey: 'INFO',
    title: 'title',
    description: 'body',
    imageUrl: null,
    imageAlt: '',
    dismissible: false,
    actions: [
      { label: 'first', style_type: 'PRIMARY' },
      { label: 'second', style_type: 'SECONDARY' },
    ],
  };
  const props = { scheme: 'light' as const, labels, content: modal };

  // A physical `right` would be mirrored to `left` by the admin's RTL style plugin.
  it('aligns the alert by logical start, inside an rtl root', () => {
    const root = draw().firstElementChild as HTMLElement;
    expect(root.getAttribute('dir')).toBe('rtl');
    expect(getComputedStyle(root).textAlign).toBe('start');
    expect(root.querySelector('[dir="auto"]')).toBeNull();
  });

  it.each([
    ['dialog', ClientDialog],
    ['drawer', ClientDrawer],
  ])('starts the %s title and description at the rtl edge', (_, Modal) => {
    const { container } = render(<Modal {...props} />);
    expect((container.firstElementChild as HTMLElement).getAttribute('dir')).toBe('rtl');
    expect(getComputedStyle(screen.getByRole('heading')).textAlign).toBe('start');
    expect(container.querySelector('[dir="auto"]')).toBeNull();
  });

  it('keeps the first button at the bottom of the drawer', () => {
    render(<ClientDrawer {...props} />);
    const row = screen.getByText('first').parentElement as HTMLElement;
    expect(getComputedStyle(row).flexDirection).toBe('column-reverse');
  });

  it('gives a modal without buttons a close icon even when not dismissible', () => {
    render(<ClientDialog {...props} content={{ ...modal, actions: [] }} />);
    expect(screen.getByLabelText(labels.close)).toBeTruthy();
  });
});
