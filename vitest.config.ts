import path from 'path';
import { defineConfig } from 'vitest/config';

// ----------------------------------------------------------------------
// Kept apart from vite.config.ts so tests do not start the dev-only plugins
// (basic-ssl, the type/lint checker). Only the `@/` alias is shared.

export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^@\/(.+)/,
        replacement: path.resolve(process.cwd(), 'src/$1'),
      },
    ],
  },
  test: {
    // Component tests (`.test.tsx`) opt into jsdom with `@vitest-environment jsdom`.
    // Playwright specs live in `e2e/` and run with `yarn test:e2e`.
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'node',
  },
});
