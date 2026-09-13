/** The recipients sheet every bulk upload in the panel takes: `user_uuid,phone_number`. */
export const USERS_TEMPLATE_URL = '/assets/templates/user-template.csv';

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

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(objectUrl);
};

export const downloadUsersTemplate = () =>
  downloadStaticFile(USERS_TEMPLATE_URL, 'user-template.csv');
