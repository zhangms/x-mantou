import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: env.VITE_BASE || './',
    cacheDir: resolve(process.cwd(), '../../node_modules/.vite/agent-intro'),
    plugins: [react()],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
    resolve: {
      alias: {
        '@': resolve(process.cwd(), 'src'),
      },
      dedupe: ['react', 'react-dom'],
    },
    server: {
      port: 5176,
      allowedHosts: true,
      fs: {
        allow: [resolve(process.cwd(), '../..')],
      },
    },
  };
});
