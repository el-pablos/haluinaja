import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          checkout: ['./src/pages/Checkout.js'],
          wallet: ['./src/pages/Wallet.js'],
        },
      },
    },
  },
  server: {
    port: 3000,
    open: false,
  },
});
