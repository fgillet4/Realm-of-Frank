import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 5182,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser'],
        },
      },
    },
  },
});
