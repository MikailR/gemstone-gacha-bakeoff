import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps the build portable to any hosting subpath.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
