import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const mobileApiBaseUrl =
    process.env.VITE_API_BASE_URL || loadEnv(mode, process.cwd(), 'VITE_').VITE_API_BASE_URL;

  if (mode === 'mobile' && !mobileApiBaseUrl?.trim()) {
    throw new Error('VITE_API_BASE_URL doit être défini dans frontend/.env.mobile pour compiler l’application Android.');
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': 'http://localhost:3000',
      },
    },
  };
});
