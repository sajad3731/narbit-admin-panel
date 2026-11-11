import basicSsl from '@vitejs/plugin-basic-ssl';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import checker from 'vite-plugin-checker';

// ----------------------------------------------------------------------

const PORT = 8080;

export default defineConfig({
  plugins: [
    basicSsl(),
    react(),
    checker({
      // Dev-only. In build mode the checker spawns its own full TS program and
      // a full ESLint pass over src/** inside `vite build` — heavy enough to OOM
      // CI. Type checking runs in its own `typecheck` CI job instead.
      enableBuild: false,
      typescript: true,
      eslint: {
        useFlatConfig: true,
        lintCommand: 'eslint "./src/**/*.{js,jsx,ts,tsx}"',
        dev: { logLevel: ['error'] },
      },
      overlay: {
        position: 'tl',
        initialIsOpen: false,
      },
    }),
  ],
  resolve: {
    alias: [
      {
        find: /^@\/(.+)/,
        replacement: path.resolve(process.cwd(), 'src/$1'),
      },
    ],
  },
  optimizeDeps: {
    // Only the lazy reports route imports the charts. Discovered on first visit, they
    // made Vite re-bundle mid-session, and the page then mixed MUI X chunks from two
    // runs: the date pickers lost their LocalizationProvider context and crashed.
    include: ['@mui/x-charts/BarChart'],
  },
  build: {
    // Gzip-sizing every chunk costs memory we don't have on the CI runner.
    reportCompressedSize: false,
  },
  server: {
    port: PORT,
    host: true,
  },
  preview: { port: PORT, host: true },
});
