import type { AnnouncementDetailDTO } from '@/domains/announcements/api/types';

import { describe, expect, it, vi } from 'vitest';

import { announcementDefaultValues, type AnnouncementFormValues } from '../schema';
import { saveAnnouncement, toWriteDTO } from '../form-mapper';

const httpError = (status: number, data: unknown = {}) =>
  Object.assign(new Error(`HTTP ${status}`), { isAxiosError: true, response: { status, data } });

const values: AnnouncementFormValues = {
  ...announcementDefaultValues,
  variant_type: 'INFO',
  description_markdown: 'سلام **دنیا**',
};

describe('saveAnnouncement', () => {
  it('sends the version it was loaded with on update', async () => {
    const update = vi.fn().mockResolvedValue({ announcement_uuid: 'a' } as AnnouncementDetailDTO);
    await saveAnnouncement(values, { id: 'a', version: 7 }, { create: vi.fn(), update });
    expect(update).toHaveBeenCalledWith({ id: 'a', data: { ...toWriteDTO(values), version: 7 } });
  });

  it('reports a 409 as a conflict and leaves the form values alone', async () => {
    const snapshot = structuredClone(values);
    const update = vi.fn().mockRejectedValue(httpError(409));

    const outcome = await saveAnnouncement(
      values,
      { id: 'a', version: 3 },
      { create: vi.fn(), update }
    );

    expect(outcome).toEqual({ kind: 'conflict' });
    expect(values).toEqual(snapshot);
  });

  it('turns a 422 with a JSON path into field errors', async () => {
    const update = vi.fn().mockRejectedValue(
      httpError(422, {
        detail: { code: 'X', message_fa: 'نامعتبر', json_path: 'audience_rule.children[0]' },
      })
    );
    const outcome = await saveAnnouncement(
      values,
      { id: 'a', version: 3 },
      { create: vi.fn(), update }
    );
    expect(outcome).toEqual({
      kind: 'invalid',
      fieldErrors: [{ path: 'audience_rule.children[0]', message: 'نامعتبر' }],
    });
  });

  it('creates without a version', async () => {
    const create = vi.fn().mockResolvedValue({ announcement_uuid: 'new' } as AnnouncementDetailDTO);
    await saveAnnouncement(values, null, { create, update: vi.fn() });
    expect(create).toHaveBeenCalledWith(toWriteDTO(values));
    expect(create.mock.calls[0][0]).not.toHaveProperty('version');
  });
});
