/** The recipients sheet every bulk upload in the panel takes: `user_uuid,phone_number`. */
export const USERS_TEMPLATE_URL = '/assets/templates/user-template.csv';

/**
 * Saves a blob as a file, through a synthetic link to an object URL that is
 * released right after — the one way every browser lands it as a download.
 */
export const saveBlob = (blob: Blob, fileName: string) => {
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(objectUrl);
};

/**
 * Saves a file served from `public/` — no request to the API, nothing to build
 * client-side. Pointing an anchor at the static path directly leaves the save up
 * to the browser, which several of them refuse for a synthetic link; reading the
 * file into a blob first always lands as a file.
 *
 * Throws when the file cannot be fetched, so the caller decides what to tell the
 * admin.
 */
export const downloadStaticFile = async (url: string, fileName: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(String(response.status));

  saveBlob(await response.blob(), fileName);
};

export const downloadUsersTemplate = () =>
  downloadStaticFile(USERS_TEMPLATE_URL, 'user-template.csv');
