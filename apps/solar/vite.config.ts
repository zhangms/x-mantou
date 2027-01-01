import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: env.VITE_BASE || './',
    cacheDir: resolve(process.cwd(), '../../node_modules/.vite/solar'),
    publicDir: false,
    plugins: [react()],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      rollupOptions: {
        input: 'solar.html',
      },
    },
    resolve: {
      dedupe: ['react', 'react-dom', 'three'],
    },
    optimizeDeps: {
      exclude: ['@x-mantou/effects'],
    },
    server: {
      port: 5175,
      allowedHosts: true,
      fs: {
        allow: [resolve(process.cwd(), '../..')],
      },
    },
  };
});
