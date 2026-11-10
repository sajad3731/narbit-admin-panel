import { test, expect } from '@playwright/test';

import { hasCredentials } from './env';

// ----------------------------------------------------------------------
// Modal image: upload → save → reopen shows the stored image.
// Runs against the real backend; the announcement it creates is deleted at the end.

// 1×1 transparent PNG.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

test.skip(!hasCredentials(), 'Set E2E_USERNAME and E2E_PASSWORD to run the E2E tests');

test('a modal keeps its uploaded image after save and reopen', async ({ page }) => {
  let createdId: string | null = null;
  let authorization: string | undefined;
  let apiOrigin: string | undefined;

  try {
    await page.goto('/announcements/create');

    await page.getByRole('radio', { name: /Modal/ }).click();
    await page.getByLabel('Message').fill(`E2E image upload ${Date.now()}`);
    await page.getByLabel('Image description (alt text)').fill('E2E banner');

    const uploaded = page.waitForResponse(
      (r) =>
        r.url().endsWith('/api/v1/admin/announcements/images') && r.request().method() === 'POST'
    );
    await page.getByLabel('Image (optional)').setInputFiles({
      name: 'banner.png',
      mimeType: 'image/png',
      buffer: PNG,
    });
    const upload = await uploaded;
    expect(upload.status()).toBe(201);
    const { url: uploadedUrl } = (await upload.json()) as { url: string };
    authorization = upload.request().headers().authorization;
    apiOrigin = new URL(upload.url()).origin;

    await expect(page.getByRole('img', { name: 'E2E banner' }).first()).toHaveAttribute(
      'src',
      uploadedUrl
    );

    const created = page.waitForResponse(
      (r) => r.url().endsWith('/api/v1/admin/announcements') && r.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Create draft' }).click();
    const createResponse = await created;
    expect(createResponse.ok()).toBe(true);
    const createBody = await createResponse.json();
    createdId = createBody.announcement_uuid as string;
    expect(createBody.image_file_uuid).toBeTruthy();
    await page.waitForURL(`**/announcements/${createdId}`);

    // Reopen from scratch: the image must come back from GET /announcements/{uuid}.
    const loaded = page.waitForResponse(
      (r) =>
        r.url().endsWith(`/api/v1/admin/announcements/${createdId}`) &&
        r.request().method() === 'GET'
    );
    await page.reload();
    const detail = await (await loaded).json();
    expect(detail.image_url).toBeTruthy();

    await expect(page.getByLabel('Image (optional)')).toBeAttached();
    // The detail has no alt text, so the editor thumbnail falls back to its own label.
    await expect(page.getByRole('img', { name: 'Current modal image' })).toHaveAttribute(
      'src',
      detail.image_url
    );
  } finally {
    if (createdId && authorization && apiOrigin) {
      await page.request.delete(`${apiOrigin}/api/v1/admin/announcements/${createdId}`, {
        headers: { authorization },
      });
    }
  }
});
