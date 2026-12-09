import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5050,
    strictPort: true,
    open: false,
  },
  preview: {
    port: 4050,
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    sourcemap: false,
  },
});
