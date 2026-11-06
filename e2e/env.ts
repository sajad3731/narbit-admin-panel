// ----------------------------------------------------------------------
// Shared by the setup and the specs (a spec may not import another test file).

export const AUTH_FILE = 'e2e/.auth/admin.json';

export const hasCredentials = () => !!process.env.E2E_USERNAME && !!process.env.E2E_PASSWORD;
