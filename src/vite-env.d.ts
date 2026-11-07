/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Dev server only: 'true' serves the gift card screens from an in-memory mock. */
  readonly VITE_GIFT_CARDS_MOCK?: string;
}
