import path from 'path';
import checker from 'vite-plugin-checker';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';

// ----------------------------------------------------------------------

const PORT = 8080;

export default defineConfig({
  plugins: [
    basicSsl(),
    react(),
    checker({
      // Dev-only. In build mode the checker spawns its own full TS program and
      // a full ESLint pass over src/**, on top of the `tsc` already in the
      // build script — three type/lint passes in one heap, which OOMs CI.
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
