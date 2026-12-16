import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const { DEV_API_UPSTREAM = 'http://127.0.0.1:3001' } = loadEnv(mode, '.', 'DEV_');

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: { '/api': DEV_API_UPSTREAM },
    },
  };
});
