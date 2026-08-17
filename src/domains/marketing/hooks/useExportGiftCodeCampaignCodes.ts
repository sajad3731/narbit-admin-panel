import { useMutation } from '@tanstack/react-query';

import _axios from '@/api/client/axios';

// The endpoint hands back a real spreadsheet (xlsx), not JSON — the OpenAPI spec
// just declares `application/json` with an open schema. The generated client
// parses every response as JSON, which decodes those bytes as UTF-8 text and
// corrupts the file, so this one call is made directly with `responseType: 'blob'`.

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const EXTENSION_BY_MIME: Record<string, string> = {
  [XLSX_MIME]: 'xlsx',
  'application/vnd.ms-excel': 'xls',
  'text/csv': 'csv',
};

/** `attachment; filename="codes.xlsx"` / `filename*=UTF-8''codes.xlsx` → `codes.xlsx`. */
const filenameFromContentDisposition = (header?: string): string | null => {
  if (!header) return null;

  const encoded = header.match(/filename\*=(?:UTF-8'')?([^;]+)/i)?.[1];
  if (encoded) return decodeURIComponent(encoded.trim().replace(/^"|"$/g, ''));

  const plain = header.match(/filename="?([^";]+)"?/i)?.[1];
  return plain ? plain.trim() : null;
};

export interface ExportedGiftCodesFile {
  blob: Blob;
  /** Server-provided name when there is one, otherwise built from the mime type. */
  filename: string;
}

export const useExportGiftCodeCampaignCodes = () =>
  useMutation({
    mutationKey: ['exportGiftCodeCampaignCodes'],
    mutationFn: async (campaignId: string): Promise<ExportedGiftCodesFile> => {
      const response = await _axios.get(
        `/api/v1/admin/marketing/gift-code-campaigns/${campaignId}/codes/export`,
        { responseType: 'blob' }
      );

      const contentType = String(response.headers['content-type'] ?? '')
        .split(';')[0]
        .trim();
      const extension = EXTENSION_BY_MIME[contentType] ?? 'xlsx';

      return {
        blob: new Blob([response.data], { type: contentType || XLSX_MIME }),
        filename:
          filenameFromContentDisposition(response.headers['content-disposition']) ??
          `gift-codes-${campaignId}.${extension}`,
      };
    },
  });
