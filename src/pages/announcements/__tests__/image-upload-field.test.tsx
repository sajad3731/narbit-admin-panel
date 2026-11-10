// @vitest-environment jsdom
import type { ReactNode } from 'react';
import type * as Locales from '@/locales';
import type { UseFormReturn } from 'react-hook-form';
import type { AnnouncementFormValues } from '../schema';

import { useEffect } from 'react';

import userEvent from '@testing-library/user-event';
import { useForm, FormProvider } from 'react-hook-form';
import { it, vi, expect, describe, afterEach, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen, render, cleanup, waitFor, within } from '@testing-library/react';

import { createTheme, ThemeProvider } from '@mui/material/styles';

import { announcementDefaultValues } from '../schema';
import { ContentSection } from '../components/editor/content-section';
import { ImageUploadField } from '../components/editor/image-upload-field';

// ----------------------------------------------------------------------
// The upload control on its own (client-side type / size checks, upload,
// failure) and inside the content section (modal-only, cleared on alert).

const uploadImage = vi.hoisted(() => vi.fn());

vi.mock('@/domains/announcements/api/endpoints', () => ({
  announcementsUploadImage: uploadImage,
}));

// Keys come back as text, so assertions do not depend on the copy.
vi.mock('@/locales', async (importOriginal) => ({
  ...(await importOriginal<typeof Locales>()),
  useTranslate: () => ({
    t: (key: string, options?: { defaultValue?: string }) => options?.defaultValue ?? key,
  }),
}));

vi.mock('@/lib/keycloak', () => ({ default: { isTokenExpired: () => false } }));

// Heavy neighbours of the content section that the image field does not touch.
vi.mock('../components/editor/markdown-field', () => ({ MarkdownField: () => null }));
vi.mock('../components/client-preview/live-preview-card', () => ({ LivePreviewCard: () => null }));

// ----------------------------------------------------------------------

/** The rendered form, for asserting on values the UI does not show. */
const formRef: { current: UseFormReturn<AnnouncementFormValues> | null } = { current: null };
const formValue = <K extends keyof AnnouncementFormValues>(name: K) =>
  formRef.current?.getValues(name);

const Harness = ({
  values,
  children,
}: {
  values?: Partial<AnnouncementFormValues>;
  children: ReactNode;
}) => {
  const methods = useForm<AnnouncementFormValues>({
    defaultValues: { ...announcementDefaultValues, ...values },
  });
  useEffect(() => {
    formRef.current = methods;
  });
  return <FormProvider {...methods}>{children}</FormProvider>;
};

const renderWithForm = (ui: ReactNode, values?: Partial<AnnouncementFormValues>) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: 0 } } })}>
      <ThemeProvider theme={createTheme({ cssVariables: true })}>
        <Harness values={values}>{ui}</Harness>
      </ThemeProvider>
    </QueryClientProvider>
  );

const fileOf = (type: string, size = 1024, name = 'banner.png') => {
  const file = new File(['x'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

/** `applyAccept: false` so the component's own check sees the wrong type. */
const setupUser = () => userEvent.setup({ applyAccept: false });

const imageInput = () => screen.getByLabelText(/announcement\.image\.label/);

beforeEach(() => {
  uploadImage.mockReset();
  formRef.current = null;
});

afterEach(cleanup);

// ----------------------------------------------------------------------

describe('ImageUploadField', () => {
  it('is a labelled file input limited to PNG, JPEG and GIF', () => {
    renderWithForm(<ImageUploadField />, { announcement_type: 'MODAL' });

    const input = imageInput();
    expect(input).toHaveProperty('type', 'file');
    expect(input.getAttribute('accept')).toBe('image/png,image/jpeg,image/gif');
  });

  it('rejects a file of another type without uploading it', async () => {
    renderWithForm(<ImageUploadField />, { announcement_type: 'MODAL' });

    await setupUser().upload(imageInput(), fileOf('application/pdf', 1024, 'notes.pdf'));

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('announcement.image.errors.type');
    expect(imageInput().getAttribute('aria-invalid')).toBe('true');
    expect(imageInput().getAttribute('aria-describedby')).toContain(alert.id);
    expect(uploadImage).not.toHaveBeenCalled();
    expect(formValue('image_file_uuid')).toBeNull();
  });

  it('rejects a file over 5 MB without uploading it', async () => {
    renderWithForm(<ImageUploadField />, { announcement_type: 'MODAL' });

    await setupUser().upload(imageInput(), fileOf('image/png', 5 * 1024 * 1024 + 1));

    expect((await screen.findByRole('alert')).textContent).toBe('announcement.image.errors.size');
    expect(uploadImage).not.toHaveBeenCalled();
  });

  it('accepts exactly 5 MB, uploads with the alt text and shows the thumbnail', async () => {
    uploadImage.mockResolvedValue({
      image_file_uuid: 'img-1',
      url: 'https://cdn.example/img-1.png',
      mime_type: 'image/png',
      size_bytes: 5 * 1024 * 1024,
    });
    renderWithForm(<ImageUploadField />, { announcement_type: 'MODAL' });
    const user = setupUser();

    await user.type(screen.getByLabelText('announcement.image.alt'), 'Spring promo');
    await user.upload(imageInput(), fileOf('image/png', 5 * 1024 * 1024));

    const thumbnail = await screen.findByRole('img', { name: 'Spring promo' });
    expect(thumbnail.getAttribute('src')).toBe('https://cdn.example/img-1.png');
    expect(uploadImage).toHaveBeenCalledWith(
      expect.objectContaining({ alt_text: 'Spring promo' }),
      expect.anything()
    );
    expect(formValue('image_file_uuid')).toBe('img-1');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('keeps the picked file and the current image when the upload fails', async () => {
    uploadImage.mockRejectedValue({
      response: {
        status: 503,
        data: {
          detail: { code: 'CONTENT_STORAGE_UNAVAILABLE', message_fa: 'فضای ذخیره در دسترس نیست' },
        },
      },
    });
    renderWithForm(<ImageUploadField />, {
      announcement_type: 'MODAL',
      image_file_uuid: 'old',
      image_url: 'https://cdn.example/old.png',
    });

    await setupUser().upload(imageInput(), fileOf('image/gif', 2048, 'new.gif'));

    expect((await screen.findByRole('alert')).textContent).toBe('فضای ذخیره در دسترس نیست');
    expect(screen.getByText(/new\.gif/)).toBeTruthy();
    expect(screen.getByRole('button', { name: /announcement\.image\.retry/ })).toBeTruthy();
    expect(formValue('image_file_uuid')).toBe('old');
    expect(formValue('image_url')).toBe('https://cdn.example/old.png');
  });

  it('removes the image', async () => {
    renderWithForm(<ImageUploadField />, {
      announcement_type: 'MODAL',
      image_file_uuid: 'old',
      image_url: 'https://cdn.example/old.png',
    });

    await setupUser().click(screen.getByRole('button', { name: /announcement\.image\.remove/ }));

    expect(formValue('image_file_uuid')).toBeNull();
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('ContentSection image control', () => {
  const typeRadio = (type: 'ALERT' | 'MODAL') =>
    within(screen.getByRole('radiogroup')).getByRole('radio', {
      name: new RegExp(`announcement\\.type\\.${type}`),
    });

  it('shows the upload only for a modal', async () => {
    renderWithForm(<ContentSection catalog={undefined} onExpandPreview={() => {}} />);
    expect(screen.queryByLabelText(/announcement\.image\.label/)).toBeNull();

    await setupUser().click(typeRadio('MODAL'));

    expect(imageInput()).toBeTruthy();
  });

  it('clears the image when the type goes back to alert', async () => {
    renderWithForm(<ContentSection catalog={undefined} onExpandPreview={() => {}} />, {
      announcement_type: 'MODAL',
      image_file_uuid: 'img-1',
      image_url: 'https://cdn.example/img-1.png',
    });

    await setupUser().click(typeRadio('ALERT'));

    await waitFor(() => expect(screen.queryByLabelText(/announcement\.image\.label/)).toBeNull());
    expect(formValue('image_file_uuid')).toBeNull();
    expect(formValue('image_url')).toBeNull();
  });
});
